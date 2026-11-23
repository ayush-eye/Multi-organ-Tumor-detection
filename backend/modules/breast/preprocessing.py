"""
Breast Mammography Preprocessing Pipeline
==========================================
Re-uses the brain MRI preprocessing pipeline verbatim — the same steps
(CLAHE + pad_resize + Gaussian blur + normalization) are appropriate for
mammography images and produce a (1, 224, 224) float32 tensor ready for inference.
"""

# Import and re-export the brain preprocessing helpers so callers can use
# either the breast-specific wrapper or the low-level primitives directly.
from backend.modules.brain.preprocessing import (
    pad_resize,
    apply_clahe,
    load_and_preprocess,
    preprocess_from_bytes,
    preprocess_array,
)

__all__ = [
    "pad_resize",
    "apply_clahe",
    "load_and_preprocess",
    "preprocess_from_bytes",
    "preprocess_array",
    "preprocess_breast_mammogram",
]


def preprocess_breast_mammogram(img_bytes: bytes):
    """Preprocess a breast mammogram image for model inference.

    Applies the standard medical-imaging pipeline:
        Load (grayscale) → Pad-resize 224×224 → Gaussian blur → CLAHE → Normalize [0,1]

    Args:
        img_bytes: Raw bytes from an uploaded mammogram file (JPEG/PNG/BMP/TIFF).

    Returns:
        torch.FloatTensor of shape (1, 224, 224), values in [0, 1].

    Raises:
        ValueError: If the bytes cannot be decoded as a valid image.
    """
    return preprocess_from_bytes(img_bytes)
