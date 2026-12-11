"""
Centralized Configuration for All Supported Organs in HQ2CL
============================================================
Defines the five modalities and their saved Keras model artifacts.
"""

from pathlib import Path

ORGAN_REGISTRY = {
    "brain": {
        "id": "brain",
        "modality": "MRI",
        "display_name": "Brain Tumor",
        "available_tasks": ["tumor_detection"],
        "model_status": "active",
        "classes": ["No Tumor", "Tumor"],
        "anomaly_label": "Brain Tumor",
        "normal_label": "No Tumor",
        "framework": "tensorflow",
        "architecture_type": "keras_quantum_hybrid",
        "module": "backend.modules.brain",
        "checkpoint": "hq2cl_brain_tumor_final.keras",
        "input_divisor": 1.0,
        "model_path_hint": "models/brain/hq2cl_brain_tumor_final.keras",
        "input_shape": (224, 224),
        "architecture": "Keras ResNet-18 + 6-Qubit PennyLane VQC (2 Classes)",
        "description": "Binary brain tumor classification from MRI using a Keras ResNet-18 feature extractor and a 6-qubit PennyLane circuit.",
    },
    "lung": {
        "id": "lung",
        "modality": "Histopathology",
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
        "input_divisor": 1.0,
        "model_path_hint": "models/lung/best_classical_cnn_lung.keras",
        "input_shape": (224, 224),
        "architecture": "Keras CNN (Conv 32-64-128-256, Softmax 6 Classes)",
        "description": "Six-class classification of lung histopathology images into adenocarcinoma, large/small cell carcinoma, squamous cell carcinoma, benign, and normal tissue.",
    },
    "breast": {
        "id": "breast",
        "modality": "Ultrasound",
        "display_name": "Breast Tumor",
        "available_tasks": ["tumor_detection", "multi_class_classification"],
        "model_status": "active",
        "classes": ["Benign", "Malignant", "Normal"],
        "anomaly_label": "Malignant",
        "normal_label": "Normal",
        "framework": "tensorflow",
        "architecture_type": "keras_mobilenet_v2",
        "module": "backend.modules.breast",
        "checkpoint": "BUSI_MobileNetV2_Model.keras",
        "input_divisor": 1.0,
        "model_path_hint": "models/breast/BUSI_MobileNetV2_Model.keras",
        "input_shape": (224, 224),
        "architecture": "Keras MobileNetV2 (BUSI Ultrasound, 3 Classes)",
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
        "input_divisor": 1.0,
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
        "input_divisor": 255.0,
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
