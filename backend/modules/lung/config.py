# Lung-specific configuration
from pathlib import Path

ROOT = Path(__file__).parent.parent.parent.parent.resolve()
MODELS_DIR = ROOT / "models"

LUNG_CLASSES = [
    "Adenocarcinoma",
    "Benign",
    "Large Cell Carcinoma",
    "Normal",
    "Small Cell Carcinoma",
    "Squamous Cell Carcinoma",
]

LUNG_CONFIG = {
    "modality": "CT",
    "classes": LUNG_CLASSES,
    "img_size": (224, 224),
    "checkpoint": str(MODELS_DIR / "lung" / "best_classical_cnn_lung.keras"),
    "hybrid_checkpoint": str(MODELS_DIR / "lung" / "best_classical_cnn_lung.keras"),
    "classical_checkpoint": str(MODELS_DIR / "lung" / "best_classical_cnn_lung.keras"),
    "description": (
        "Lung histopathology classifier. Categorizes scans into six classes: "
        "Adenocarcinoma, Benign, Large Cell Carcinoma, Normal, "
        "Small Cell Carcinoma, and Squamous Cell Carcinoma."
    ),
    "architecture": "Custom CNN (Conv 32-64-128-256, GAP, Dense 256/128, Softmax 6 Classes)",
    "model_path_hint": "models/lung/best_classical_cnn_lung.keras",
}
