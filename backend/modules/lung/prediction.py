"""
Lung Cancer Prediction Module
=============================
Delegates to the multi-organ prediction engine (organ_manager.py).
When the checkpoint is absent, ModelNotAvailableError is raised with
a clear message including the exact expected file path.

Required checkpoint: models/lung/best_classical_cnn_lung.keras
"""

import torch
from pathlib import Path

from backend.modules.organ_manager import (
    predict_organ_tumor,
    ModelNotAvailableError,
)
from backend.modules.lung.config import LUNG_CONFIG


def predict_lung_tumor(img_tensor: torch.Tensor, img_bytes: bytes = None) -> dict:
    """Predict lung cancer subtype from a preprocessed CT / histopathology scan.

    Args:
        img_tensor: Preprocessed image tensor of shape (1, 224, 224) or (224, 224).
        img_bytes:  Raw image bytes used by the Keras inference pipeline.

    Returns:
        dict with keys:
            - ``prediction``  (str)  : predicted class label among 6 classes
            - ``probability`` (float): probability of the predicted class
            - ``confidence``  (float): confidence in the predicted class
            - ``class_probabilities`` (dict): per-class softmax scores
            - ``model``              : loaded Keras model instance
            - ``organ_config`` (dict): lung organ configuration
            - ``framework``   (str)  : "tensorflow"

    Raises:
        ModelNotAvailableError: If the lung checkpoint file is not found at
            ``models/lung/best_classical_cnn_lung.keras``.
    """
    return predict_organ_tumor("lung", img_tensor, img_bytes)


def get_lung_model_info() -> dict:
    """Return lung model checkpoint path and availability status."""
    path = Path(LUNG_CONFIG["checkpoint"])
    return {
        "available": path.exists(),
        "checkpoint": str(path),
        "model_path_hint": LUNG_CONFIG["model_path_hint"],
        "modality": LUNG_CONFIG["modality"],
        "classes": LUNG_CONFIG["classes"],
        "architecture": LUNG_CONFIG["architecture"],
    }
