# Breast-specific configuration
import os
from pathlib import Path

ROOT = Path(__file__).parent.parent.parent.parent.resolve()
MODELS_DIR = ROOT / "models"
CHECKPOINT_DIR = ROOT / "checkpoints"

BREAST_CONFIG = {
    "modality": "Ultrasound",
    "classes": ["Benign", "Malignant", "Normal"],
    "img_size": (224, 224),
    "checkpoint": str(MODELS_DIR / "breast" / "BUSI_MobileNetV2_Model.pth"),
    "hybrid_checkpoint": str(MODELS_DIR / "breast" / "BUSI_MobileNetV2_Model.pth"),
    "classical_checkpoint": str(MODELS_DIR / "breast" / "BUSI_MobileNetV2_Model.pth"),
    "description": (
        "Breast ultrasound classification model. Categorizes scans into "
        "Benign, Malignant, or Normal tissue using a pretrained MobileNetV2 deep learning architecture."
    ),
    "architecture": "MobileNetV2 Deep CNN (BUSI Ultrasound Pretrained)",
    "model_path_hint": "models/breast/BUSI_MobileNetV2_Model.pth",
}
