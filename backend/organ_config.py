"""
Centralized Configuration for All Supported Organs in HQ2CL
============================================================
Defines the registry of all five organ modalities:
  1. Brain  - Hybrid Quantum-Classical (ResNet-18 + 4-qubit VQC)
  2. Lung   - Classical CNN (6 Histopathology Classes)
  3. Breast - Hybrid Quantum-Classical (ResNet-18 + 4-qubit VQC)
  4. Liver  - MobileNetV2 Deep CNN (5 Classes)
  5. Skin   - 11-Class Deep CNN (Dermoscopy)
"""

from pathlib import Path

ORGAN_REGISTRY = {
    "brain": {
        "id": "brain",
        "modality": "MRI",
        "display_name": "Brain Tumor",
        "available_tasks": ["tumor_detection", "model_comparison", "grad_cam"],
        "model_status": "active",
        "classes": ["No Tumor", "Tumor"],
        "anomaly_label": "Brain Tumor",
        "normal_label": "No Tumor",
        "framework": "pytorch",
        "architecture_type": "quantum_hybrid",
        "module": "backend.modules.brain",
        "checkpoint": "best_hybrid_quantum_brain.pth",
        "classical_checkpoint": "best_classical_cnn.pth",
        "model_path_hint": "models/brain/best_hybrid_quantum_brain.pth",
        "input_shape": (224, 224),
        "architecture": "Hybrid ResNet-18 + 4-qubit VQC (PennyLane StronglyEntanglingLayers)",
        "description": "Hybrid quantum-classical binary detection of brain tumors from T1/T2/FLAIR MRI scans.",
    },
    "lung": {
        "id": "lung",
        "modality": "CT",
        "display_name": "Lung Cancer",
        "available_tasks": ["tumor_detection", "multi_class_classification"],
        "model_status": "active",
        "classes": [
            "Adenocarcinoma",
            "Benign",
            "Large Cell Carcinoma",
            "Normal",
            "Small Cell Carcinoma",
            "Squamous Cell Carcinoma",
        ],
        "anomaly_label": "Lung Carcinoma",
        "normal_label": "Normal",
        "framework": "tensorflow",
        "architecture_type": "keras_cnn",
        "module": "backend.modules.lung",
        "checkpoint": "best_classical_cnn_lung.keras",
        "model_path_hint": "models/lung/best_classical_cnn_lung.keras",
        "input_shape": (224, 224),
        "architecture": "Custom CNN (Conv 32-64-128-256, GAP, Dense 256/128, Softmax 6 Classes)",
        "description": "Multi-class classification of lung histopathology into adenocarcinoma, large/small cell carcinoma, squamous cell carcinoma, benign, and normal tissue.",
    },
    "breast": {
        "id": "breast",
        "modality": "Ultrasound",
        "display_name": "Breast Tumor",
        "available_tasks": ["tumor_detection", "multi_class_classification", "grad_cam"],
        "model_status": "active",
        "classes": ["Benign", "Malignant", "Normal"],
        "anomaly_label": "Malignant",
        "normal_label": "Normal",
        "framework": "pytorch",
        "architecture_type": "mobilenet_v2",
        "module": "backend.modules.breast",
        "checkpoint": "BUSI_MobileNetV2_Model.pth",
        "classical_checkpoint": "BUSI_MobileNetV2_Model.pth",
        "model_path_hint": "models/breast/BUSI_MobileNetV2_Model.pth",
        "input_shape": (224, 224),
        "architecture": "MobileNetV2 Deep CNN (BUSI Ultrasound Pretrained)",
        "description": "Classification of breast lesions into Benign, Malignant, or Normal from ultrasound imaging using MobileNetV2.",
    },
    "liver": {
        "id": "liver",
        "modality": "CT",
        "display_name": "Liver Tumor",
        "available_tasks": ["tumor_detection", "multi_class_classification"],
        "model_status": "active",
        "classes": [
            "Angiosarcoma",
            "Cholangiocarcinoma",
            "Healthy",
            "Hemangioma",
            "Hepatocellular_Carcinoma"
        ],
        "anomaly_label": "Liver Lesion/Tumor",
        "normal_label": "Healthy",
        "framework": "tensorflow",
        "architecture_type": "keras_mobilenet_v2",
        "module": "backend.modules.liver",
        "checkpoint": "mobilenetv2_liver_final.keras",
        "model_path_hint": "models/liver/mobilenetv2_liver_final.keras",
        "input_shape": (224, 224),
        "architecture": "MobileNetV2 Transfer Learning with GlobalAveragePooling2D & Dense Classification (5 Classes)",
        "description": "Multi-class categorization of liver lesions into 5 distinct pathological classes from contrast-enhanced abdominal CT.",
    },
    "skin": {
        "id": "skin",
        "modality": "Dermoscopy",
        "display_name": "Skin Lesion",
        "available_tasks": ["tumor_detection", "multi_class_classification"],
        "model_status": "active",
        "classes": [
            "Eczema",
            "Melanoma",
            "Atopic Dermatitis",
            "Basal Cell Carcinoma",
            "Melanocytic Nevi",
            "Benign Keratosis-like Lesions",
            "Psoriasis/Lichen Planus",
            "Seborrheic Keratoses",
            "Tinea/Ringworm/Candidiasis",
            "Warts/Molluscum/Viral Infections",
            "Normal Skin"
        ],
        "anomaly_label": "Melanoma / Skin Lesion",
        "normal_label": "Normal Skin",
        "framework": "tensorflow",
        "architecture_type": "keras_resnet18",
        "module": "backend.modules.skin",
        "checkpoint": "skin_disease_ResNet18_11_classes.keras",
        "model_path_hint": "models/skin/skin_disease_ResNet18_11_classes.keras",
        "input_shape": (224, 224),
        "architecture": "ResNet-18 Deep CNN (11 Pathological Classes)",
        "description": "Fine-grained 11-class classification of pigmented lesions, melanomas, carcinomas, and dermatological conditions.",
    }
}


def get_organ_config(organ_id: str) -> dict:
    """Retrieve organ configuration dict by organ_id (case-insensitive)."""
    if not organ_id:
        return ORGAN_REGISTRY["brain"]
    return ORGAN_REGISTRY.get(organ_id.lower(), None)


def get_all_organs() -> list:
    """Return list of all organ configurations."""
    return list(ORGAN_REGISTRY.values())
