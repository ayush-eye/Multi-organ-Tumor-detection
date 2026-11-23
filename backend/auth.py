"""
Authentication helpers for HQ2CL
================================
* Password hashing via Werkzeug (PBKDF2).
* Stateless auth tokens signed with itsdangerous (no extra DB round-trip needed
  beyond loading the user).
* `require_auth` decorator that puts the current user document on `flask.g`.

Tokens may be supplied either as a standard `Authorization: Bearer <token>`
header, or as a `?token=` query parameter (needed for <img> tags that cannot
set custom headers).
"""

import os
from functools import wraps

from flask import g, jsonify, request
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer
from werkzeug.security import check_password_hash, generate_password_hash

import backend.database as db

SECRET_KEY = os.environ.get("SECRET_KEY", "hq2cl-dev-secret-change-me")
TOKEN_MAX_AGE = int(os.environ.get("TOKEN_MAX_AGE", "604800"))  # 7 days
_SALT = "hq2cl-auth"

_serializer = URLSafeTimedSerializer(SECRET_KEY, salt=_SALT)


# ── Passwords ─────────────────────────────────────────────────────────────────

def hash_password(raw: str) -> str:
    return generate_password_hash(raw)


def verify_password(raw: str, hashed: str) -> bool:
    if not raw or not hashed:
        return False
    return check_password_hash(hashed, raw)


# ── Tokens ────────────────────────────────────────────────────────────────────

def generate_token(user_id) -> str:
    return _serializer.dumps({"uid": str(user_id)})


def verify_token(token: str):
    try:
        data = _serializer.loads(token, max_age=TOKEN_MAX_AGE)
    except (BadSignature, SignatureExpired):
        return None
    return data.get("uid")


def _extract_token() -> str | None:
    header = request.headers.get("Authorization", "")
    if header.startswith("Bearer "):
        return header[7:].strip() or None
    return request.args.get("token") or None


def current_user() -> dict | None:
    """Resolve the authenticated user from the request, or None."""
    token = _extract_token()
    if not token:
        return None
    uid = verify_token(token)
    if not uid:
        return None
    try:
        return db.get_user_by_id(uid)
    except Exception:  # noqa: BLE001 - database unavailable -> treat as anonymous
        return None


def require_auth(func):
    """Decorator: reject the request with 401 unless a valid token is present.

    On success the user document is available as `g.user`.
    """
    @wraps(func)
    def wrapper(*args, **kwargs):
        user = current_user()
        if not user:
            return jsonify({"error": "Authentication required"}), 401
        g.user = user
        return func(*args, **kwargs)

    return wrapper
