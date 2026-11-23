# backend/modules/breast/__init__.py
# Breast Mammography Tumor Detection module — Hybrid Quantum-Classical (ResNet18 + 4-qubit VQC)
#
# Public API:
#   predict_breast_tumor(img_tensor, img_bytes=None) -> dict
#   get_breast_model_info()                          -> dict
#   preprocess_breast_mammogram(img_bytes)           -> torch.Tensor
#   BREAST_CONFIG                                    -> dict

from .prediction import predict_breast_tumor, get_breast_model_info
from .preprocessing import preprocess_breast_mammogram
from .config import BREAST_CONFIG

__all__ = [
    "predict_breast_tumor",
    "get_breast_model_info",
    "preprocess_breast_mammogram",
    "BREAST_CONFIG",
]
