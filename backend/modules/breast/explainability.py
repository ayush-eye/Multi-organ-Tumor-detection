"""
Breast Explainability — Grad-CAM Heatmap Generation
=====================================================
Delegates to the shared brain Grad-CAM implementation.
Both brain and breast use the same HybridModel architecture (ResNet18 + VQC),
so the target layer hook and heatmap blending logic are identical.
"""

import torch
from backend.modules.brain.explainability import generate_gradcam as _generate_gradcam


def generate_breast_gradcam(model, img_tensor: torch.Tensor) -> str:
    """Generate a Grad-CAM heatmap overlay for a breast mammogram prediction.

    Uses the last residual block of the ResNet18 backbone as the target layer.
    The activation map highlights the mammogram regions most influential to the
    model's output, blended with the original image for interpretability.

    Args:
        model:      Loaded HybridModel instance (from organ_manager.get_hybrid_model).
        img_tensor: Preprocessed input tensor of shape (1, 224, 224).

    Returns:
        Base64-encoded PNG data URI string (``"data:image/png;base64,..."``),
        or ``None`` if heatmap generation fails.
    """
    return _generate_gradcam(model, img_tensor)
