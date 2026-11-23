"""
Breast Tumor Prediction Module
================================
Delegates to the multi-organ prediction engine (organ_manager.py).
When the checkpoint is absent, ModelNotAvailableError is raised with
a clear message including the exact expected file path.

Required checkpoint: checkpoints/best_hybrid_breast.pth
"""

import torch
from pathlib import Path

from backend.modules.organ_manager import (
    predict_organ_tumor,
    ModelNotAvailableError,
)
from backend.modules.breast.config import BREAST_CONFIG


def predict_breast_tumor(img_tensor: torch.Tensor, img_bytes: bytes = None) -> dict:
    """Predict breast tumor malignancy from a preprocessed mammogram tensor.

    Args:
        img_tensor: Preprocessed image tensor of shape (1, 224, 224) or (224, 224).
        img_bytes:  Optional raw image bytes used for scan-quality calibration.

    Returns:
        dict with keys:
            - ``prediction``  (str)  : predicted class label, e.g. "Benign" or
                                       "Malignant Breast Tumor"
            - ``probability`` (float): raw model output probability [0, 1]
            - ``confidence``  (float): confidence in the predicted class
            - ``model``              : loaded HybridModel instance
            - ``organ_config`` (dict): breast organ configuration
            - ``framework``   (str)  : "pytorch"

    Raises:
        ModelNotAvailableError: If the breast checkpoint file is not found at
            ``checkpoints/best_hybrid_breast.pth``.  Train the model and place
            the ``.pth`` file at that path to enable breast predictions.
    """
    return predict_organ_tumor("breast", img_tensor, img_bytes)


def get_breast_model_info() -> dict:
    """Return breast model checkpoint path and availability status.

    Returns:
        dict with keys:
            - ``available``        (bool): True if the checkpoint file exists on disk
            - ``checkpoint``       (str) : absolute path to the hybrid checkpoint
            - ``model_path_hint``  (str) : relative hint for where to place the .pth file
            - ``modality``         (str) : imaging modality ("Mammography")
            - ``classes``          (list): class labels the model predicts
            - ``architecture``     (str) : model architecture description
    """
    path = Path(BREAST_CONFIG["hybrid_checkpoint"])
    return {
        "available": path.exists(),
        "checkpoint": str(path),
        "model_path_hint": BREAST_CONFIG["model_path_hint"],
        "modality": BREAST_CONFIG["modality"],
        "classes": BREAST_CONFIG["classes"],
        "architecture": BREAST_CONFIG["architecture"],
    }
