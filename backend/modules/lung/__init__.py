# backend/modules/lung/__init__.py
# Lung cancer histopathology module — Keras Custom CNN (6 classes)
#
# Public API:
#   predict_lung_tumor(img_tensor, img_bytes=None) -> dict
#   get_lung_model_info()                          -> dict
#   preprocess_lung_ct(img_bytes)                  -> torch.Tensor
#   LUNG_CONFIG                                    -> dict

from .prediction import predict_lung_tumor, get_lung_model_info
from .preprocessing import preprocess_lung_ct
from .config import LUNG_CONFIG

__all__ = [
    "predict_lung_tumor",
    "get_lung_model_info",
    "preprocess_lung_ct",
    "LUNG_CONFIG",
]
