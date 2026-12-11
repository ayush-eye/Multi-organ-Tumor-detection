"""
Remote Prediction Client
========================
Delegates organ inference to the hosted multi-organ prediction service
instead of loading local ``.keras`` weights.

Service contract (verified against the deployed service):
    POST {base}/predict/{organ}
    multipart/form-data, single field ``file`` (binary image)
    -> JSON
       {
         "organ": "brain",
         "display_name": "Brain Tumor",
         "modality": "MRI",
         "prediction": "No Tumor",
         "confidence": 0.9332,
         "probabilities": {"No Tumor": 0.9332, "Tumor": 0.0668},
         "note": "Educational use only, not a medical diagnosis"
       }

The base URL is read from the ``ORGAN_PREDICT_API_BASE`` environment
variable. Setting it to an empty string disables remote mode and makes
the backend fall back to loading local models from the ``models/`` folder.
"""

import os

import requests

DEFAULT_PREDICT_API_BASE = "https://organ-apis.onrender.com"
REQUEST_TIMEOUT_SECONDS = 120


class RemotePredictError(RuntimeError):
    """Raised when the remote prediction service is unreachable or fails."""


def get_predict_api_base() -> str:
    """Return the configured prediction API base URL ('' disables remote mode)."""
    base = os.environ.get("ORGAN_PREDICT_API_BASE", DEFAULT_PREDICT_API_BASE) or ""
    return base.strip().rstrip("/")


def is_remote_enabled() -> bool:
    """True when predictions should be delegated to the remote API."""
    return bool(get_predict_api_base())


def predict_organ_remote(organ_id: str, img_bytes: bytes,
                         filename: str = "scan.png") -> dict:
    """
    Send an image to ``{base}/predict/{organ}`` and normalise the response
    into the dict shape returned by ``predict_organ_tumor`` in organ_manager.
    """
    base = get_predict_api_base()
    if not base:
        raise RemotePredictError("ORGAN_PREDICT_API_BASE is not configured.")

    url = f"{base}/predict/{organ_id.lower()}"
    try:
        response = requests.post(
            url,
            files={"file": (filename, img_bytes, "application/octet-stream")},
            timeout=REQUEST_TIMEOUT_SECONDS,
        )
        response.raise_for_status()
        data = response.json()
    except requests.RequestException as exc:
        raise RemotePredictError(f"Remote prediction request to {url} failed: {exc}") from exc
    except ValueError as exc:
        raise RemotePredictError(f"Remote prediction returned invalid JSON: {exc}") from exc

    probabilities = {
        str(name): float(prob)
        for name, prob in (data.get("probabilities") or {}).items()
    }
    confidence = float(data.get("confidence", 0.0))

    return {
        "prediction":          data.get("prediction"),
        "confidence":          confidence,
        "probability":         confidence,
        "class_probabilities": {name: round(prob, 4) for name, prob in probabilities.items()},
        "model":               data.get("display_name", organ_id),
        "framework":           "tensorflow",
        "organ":               data.get("organ", organ_id),
        "served_by":           base,
    }
