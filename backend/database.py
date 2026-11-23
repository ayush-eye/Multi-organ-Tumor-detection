"""
MongoDB Layer for HQ2CL
=======================
Central data-access module for the platform.

Collections
-----------
users     : registered accounts (name, email, password_hash, created_at)
analyses  : one document per scan analysis, linked to a user and a GridFS file
GridFS    : raw uploaded scan images, referenced by analyses.image_file_id

Design notes
------------
* The MongoClient is created lazily, so importing this module never requires a
  reachable database (the Flask app still boots with the dummy/placeholder URI).
* Every helper is a plain function; routes are responsible for turning pymongo
  errors into HTTP responses.
"""

import os
from datetime import datetime, timezone
from pathlib import Path

from bson import ObjectId
from bson.errors import InvalidId
from dotenv import load_dotenv
import gridfs
from gridfs.errors import NoFile
from pymongo import ASCENDING, DESCENDING, MongoClient

# Load .env from the project root (one level above backend/)
ROOT_DIR = Path(__file__).resolve().parent.parent
load_dotenv(ROOT_DIR / ".env")

MONGODB_URI = os.environ.get(
    "MONGODB_URI",
    # Dummy placeholder — replace via .env / environment variable
    "mongodb://dummy_user:dummy_password@dummy-host:27017/?authSource=admin",
)
MONGODB_DB = os.environ.get("MONGODB_DB", "hq2cl")

_client: MongoClient | None = None


def get_client() -> MongoClient:
    """Return a shared MongoClient (created on first use)."""
    global _client
    if _client is None:
        _client = MongoClient(MONGODB_URI, serverSelectionTimeoutMS=5000)
    return _client


def get_db():
    return get_client()[MONGODB_DB]


def get_users():
    return get_db()["users"]


def get_analyses():
    return get_db()["analyses"]


def get_fs() -> gridfs.GridFS:
    """GridFS bucket used to store raw scan images."""
    return gridfs.GridFS(get_db())


def ensure_indexes() -> None:
    """Create indexes. Safe to call repeatedly; requires a live connection."""
    get_users().create_index([("email", ASCENDING)], unique=True)
    get_analyses().create_index([("user_id", ASCENDING), ("created_at", DESCENDING)])


def db_status() -> dict:
    """Lightweight connectivity + collection stats for the /health endpoint."""
    try:
        db = get_db()
        get_client().admin.command("ping")
        return {
            "connected": True,
            "database": MONGODB_DB,
            "users": db["users"].estimated_document_count(),
            "analyses": db["analyses"].estimated_document_count(),
        }
    except Exception as exc:  # noqa: BLE001 - report any driver/network error
        return {"connected": False, "database": MONGODB_DB, "error": str(exc)}


# ── Helpers ───────────────────────────────────────────────────────────────────

def to_object_id(value):
    """Convert a string to ObjectId, returning None when invalid."""
    if isinstance(value, ObjectId):
        return value
    try:
        return ObjectId(str(value))
    except (InvalidId, TypeError):
        return None


def _now() -> datetime:
    return datetime.now(timezone.utc)


def serialize_user(doc: dict | None) -> dict | None:
    if not doc:
        return None
    return {
        "id": str(doc["_id"]),
        "name": doc.get("name"),
        "email": doc.get("email"),
        "created_at": doc.get("created_at").isoformat() if doc.get("created_at") else None,
    }


def serialize_analysis(doc: dict | None) -> dict | None:
    """Shape a MongoDB analysis document for the JSON API / React frontend."""
    if not doc:
        return None
    return {
        "id": str(doc["_id"]),
        "organ": doc.get("organ"),
        "organName": doc.get("organ_name"),
        "modality": doc.get("modality"),
        "prediction": doc.get("prediction"),
        "confidence": doc.get("confidence"),
        "raw_prob": doc.get("raw_prob"),
        "class_probabilities": doc.get("class_probabilities", {}),
        "model": doc.get("model"),
        "framework": doc.get("framework"),
        "image_file_id": str(doc["image_file_id"]) if doc.get("image_file_id") else None,
        "image_filename": doc.get("image_filename"),
        "timestamp": doc.get("created_at").isoformat() if doc.get("created_at") else None,
    }


# ── User operations ───────────────────────────────────────────────────────────

def create_user(name: str, email: str, password_hash: str) -> dict:
    """Insert a new user and return the raw document."""
    doc = {
        "name": name,
        "email": email.strip().lower(),
        "password_hash": password_hash,
        "created_at": _now(),
    }
    result = get_users().insert_one(doc)
    doc["_id"] = result.inserted_id
    return doc


def get_user_by_email(email: str) -> dict | None:
    return get_users().find_one({"email": email.strip().lower()})


def get_user_by_id(user_id) -> dict | None:
    oid = to_object_id(user_id)
    if not oid:
        return None
    return get_users().find_one({"_id": oid})


# ── Analysis + GridFS operations ──────────────────────────────────────────────

def save_image(data: bytes, filename: str, content_type: str, metadata: dict | None = None):
    """Store raw image bytes in GridFS; returns the GridFS file id."""
    return get_fs().put(
        data,
        filename=filename,
        content_type=content_type,
        metadata=metadata or {},
    )


def open_image(file_id):
    """Return the GridFS file handle for a stored image (or None)."""
    oid = to_object_id(file_id)
    if not oid:
        return None
    try:
        return get_fs().get(oid)
    except NoFile:
        return None


def save_analysis(user_id, record: dict, image_file_id=None) -> ObjectId:
    """Persist one analysis record. `user_id` may be None for anonymous runs."""
    doc = {
        "user_id": to_object_id(user_id) if user_id else None,
        "organ": record.get("organ"),
        "organ_name": record.get("organ_name"),
        "modality": record.get("modality"),
        "prediction": record.get("prediction"),
        "confidence": record.get("confidence"),
        "raw_prob": record.get("raw_prob"),
        "class_probabilities": record.get("class_probabilities", {}),
        "model": record.get("model"),
        "framework": record.get("framework"),
        "image_file_id": to_object_id(image_file_id) if image_file_id else None,
        "image_filename": record.get("image_filename"),
        "created_at": _now(),
    }
    return get_analyses().insert_one(doc).inserted_id


def list_analyses(user_id, limit: int = 100) -> list[dict]:
    """Return a user's analyses, newest first."""
    oid = to_object_id(user_id)
    if not oid:
        return []
    cursor = (
        get_analyses()
        .find({"user_id": oid})
        .sort("created_at", DESCENDING)
        .limit(limit)
    )
    return [serialize_analysis(d) for d in cursor]


def get_analysis(analysis_id, user_id) -> dict | None:
    """Fetch one analysis owned by the given user."""
    aid = to_object_id(analysis_id)
    uid = to_object_id(user_id)
    if not aid or not uid:
        return None
    return get_analyses().find_one({"_id": aid, "user_id": uid})


def delete_analysis(analysis_id, user_id) -> bool:
    """Delete an analysis and its GridFS image. Returns True when removed."""
    doc = get_analysis(analysis_id, user_id)
    if not doc:
        return False
    if doc.get("image_file_id"):
        fs = get_fs()
        try:
            fs.delete(to_object_id(doc["image_file_id"]))
        except Exception:  # noqa: BLE001 - image may already be gone
            pass
    get_analyses().delete_one({"_id": doc["_id"]})
    return True
