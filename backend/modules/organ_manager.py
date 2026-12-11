"""
Multi-Organ Model Manager & Prediction Engine
=============================================
Provides model loading, caching, inference, and prediction
for all five supported organ modalities:
  1. Brain  (Keras ResNet-18 + PennyLane VQC, 2-class)
  2. Lung   (Keras CNN, 6-class)
  3. Breast (Keras MobileNetV2, 3-class)
  4. Liver  (Keras MobileNetV2, 5-class)
  5. Skin   (Keras ResNet-18, 11-class)

Models are dynamically loaded on-demand and cached in memory.
If a model's trained weights file is not yet present on disk,
a descriptive ModelNotAvailableError is raised with exact placement
instructions.
"""

import os
from pathlib import Path
import torch
import numpy as np
import cv2
import base64

from backend.organ_config import ORGAN_REGISTRY, get_organ_config
from backend.modules.brain.model.hybrid import HybridModel, load_model
from backend.modules.brain.model.cnn import ClassicalCNNClassifier
from backend.modules.remote_predict import (
    is_remote_enabled,
    predict_organ_remote,
    RemotePredictError,
)

ROOT           = Path(__file__).parent.parent.parent.resolve()
BACKEND_DIR    = ROOT / "backend"
CHECKPOINT_DIR = ROOT / "checkpoints"
MODELS_DIR     = ROOT / "models"
DEVICE         = "cuda" if torch.cuda.is_available() else "cpu"

_HYBRID_MODELS    = {}
_CLASSICAL_MODELS = {}
_KERAS_MODELS     = {}

ORGAN_CHECKPOINT_CANDIDATES = {
    "brain": ["hq2cl_brain_tumor_final.keras"],
    "lung": ["best_classical_cnn_lung.keras"],
    "breast": ["BUSI_MobileNetV2_Model.keras"],
    "liver": ["mobilenetv2_liver_final.keras"],
    "skin": ["skin_disease_ResNet18_11_classes.keras"],
}


class ModelNotAvailableError(RuntimeError):
    """Raised when an organ's checkpoint/weights file is absent on disk."""


def _resolve_checkpoint_path(organ_cfg: dict, organ_id: str) -> Path:
    """
    Resolve the checkpoint file path for an organ, checking standard locations:
      1. Explicit path in organ_cfg
      2. checkpoints/ directory
      3. models/{organ_id}/ directory
      4. Known candidate filenames for this organ
    """
    ckpt_name = organ_cfg.get("checkpoint", "")
    organ_id = organ_id.lower()
    candidates = [ckpt_name] if ckpt_name else []
    if organ_id in ORGAN_CHECKPOINT_CANDIDATES:
        for c in ORGAN_CHECKPOINT_CANDIDATES[organ_id]:
            if c not in candidates:
                candidates.append(c)

    # 1. If relative path starting with ".."
    if ckpt_name.startswith(".."):
        p = (BACKEND_DIR / ckpt_name).resolve()
        if p.exists():
            return p

    # 2. Check each candidate in models/{organ_id}/ and checkpoints/
    for cand in candidates:
        cand_name = Path(cand).name
        # Check models/{organ_id}/cand_name
        p_model = MODELS_DIR / organ_id / cand_name
        if p_model.exists():
            return p_model
        # Check checkpoints/cand_name
        p_ckpt = CHECKPOINT_DIR / cand_name
        if p_ckpt.exists():
            return p_ckpt

    # Default expected path for user guidance
    if organ_cfg.get("framework") == "tensorflow" or organ_id in ("liver", "skin", "breast", "brain", "lung"):
        candidate_model = MODELS_DIR / organ_id / Path(ckpt_name).name
        return candidate_model
    return CHECKPOINT_DIR / Path(ckpt_name).name


def _resolve_classical_checkpoint_path(organ_cfg: dict, organ_id: str) -> Path:
    """Resolve classical comparison checkpoint path."""
    ckpt_name = organ_cfg.get("classical_checkpoint", "best_classical_cnn.pth")
    organ_id = organ_id.lower()

    candidate = CHECKPOINT_DIR / ckpt_name
    if candidate.exists():
        return candidate

    candidate_model = MODELS_DIR / organ_id / Path(ckpt_name).name
    if candidate_model.exists():
        return candidate_model

    return candidate


def _check_checkpoint(organ_id: str, ckpt_path: Path, model_kind: str = "hybrid") -> None:
    """Raise ModelNotAvailableError with an informative message if absent."""
    if not ckpt_path.exists():
        organ_cfg = get_organ_config(organ_id) or {}
        display_name = organ_cfg.get("display_name", organ_id.capitalize())
        hint = organ_cfg.get("model_path_hint", str(ckpt_path))
        raise ModelNotAvailableError(
            f"No trained {model_kind} checkpoint found for {display_name} ('{organ_id}'). "
            f"Expected file at: '{hint}' (resolved: {ckpt_path}). "
            f"To activate prediction, please place the trained model file in the designated folder."
        )


def get_hybrid_model(organ_id: str = "brain") -> HybridModel:
    """
    Load (or return cached) Hybrid Quantum-Classical model for the specified organ.
    Raises ModelNotAvailableError if checkpoint is missing.
    """
    global _HYBRID_MODELS
    organ_id = (organ_id or "brain").lower()

    if organ_id in _HYBRID_MODELS and _HYBRID_MODELS[organ_id] is not None:
        return _HYBRID_MODELS[organ_id]

    organ_cfg = get_organ_config(organ_id) or ORGAN_REGISTRY["brain"]
    ckpt_path = _resolve_checkpoint_path(organ_cfg, organ_id)

    _check_checkpoint(organ_id, ckpt_path, model_kind="hybrid quantum-classical")

    model = load_model(str(ckpt_path), device=DEVICE, n_quantum_layers=3)
    print(f"[{organ_cfg['display_name']}] Hybrid Quantum Model loaded from {ckpt_path}")
    _HYBRID_MODELS[organ_id] = model
    return model


def get_classical_model(organ_id: str = "brain") -> ClassicalCNNClassifier:
    """
    Load (or return cached) Classical CNN model for the specified organ.
    Raises ModelNotAvailableError if checkpoint is missing.
    """
    global _CLASSICAL_MODELS
    organ_id = (organ_id or "brain").lower()

    if organ_id in _CLASSICAL_MODELS and _CLASSICAL_MODELS[organ_id] is not None:
        return _CLASSICAL_MODELS[organ_id]

    organ_cfg = get_organ_config(organ_id) or ORGAN_REGISTRY["brain"]
    ckpt_path = _resolve_classical_checkpoint_path(organ_cfg, organ_id)

    _check_checkpoint(organ_id, ckpt_path, model_kind="classical CNN")

    model = ClassicalCNNClassifier(pretrained=False).to(DEVICE)
    checkpoint = torch.load(str(ckpt_path), map_location=DEVICE, weights_only=False)
    model.load_state_dict(checkpoint["model_state_dict"])
    model.eval()
    print(f"[{organ_cfg['display_name']}] Classical CNN model loaded from {ckpt_path}")
    _CLASSICAL_MODELS[organ_id] = model
    return model


def _clean_keras_quantization_config(keras_path: Path) -> Path:
    """Remove newer Keras config fields unsupported by the installed runtime."""
    import zipfile, json
    cache_dir = ROOT / "cache"
    cache_dir.mkdir(parents=True, exist_ok=True)
    patched_path = cache_dir / f"patched_{keras_path.name}"
    
    try:
        if patched_path.exists() and patched_path.stat().st_mtime >= keras_path.stat().st_mtime:
            return patched_path
    except Exception:
        pass

    try:
        with zipfile.ZipFile(keras_path, 'r') as zin:
            cfg = json.loads(zin.read('config.json').decode('utf-8'))
            unsupported_fields = {
                'quantization_config',
                'input_axes',
                'output_axes',
                'renorm',
                'renorm_clipping',
                'renorm_momentum',
            }

            def clean(obj):
                if isinstance(obj, dict):
                    for key in unsupported_fields:
                        obj.pop(key, None)
                    for v in obj.values():
                        clean(v)
                elif isinstance(obj, list):
                    for v in obj:
                        clean(v)
                return obj
            cfg = clean(cfg)
            with zipfile.ZipFile(patched_path, 'w') as zout:
                for item in zin.infolist():
                    if item.filename == 'config.json':
                        zout.writestr(item, json.dumps(cfg).encode('utf-8'))
                    else:
                        zout.writestr(item, zin.read(item.filename))
        return patched_path
    except Exception as e:
        print(f"[Keras Patch Warning] Could not patch {keras_path}: {e}")
        return keras_path


def _get_brain_quantum_layer(tf):
    """Recreate the custom layer stored in the Brain Keras archive."""
    import pennylane as qml

    @tf.keras.utils.register_keras_serializable(
        package="HQ2CL",
        name="PennyLaneQuantumLayer",
    )
    class PennyLaneQuantumLayer(tf.keras.layers.Layer):
        def __init__(self, n_qubits=6, n_layers=3, **kwargs):
            super().__init__(**kwargs)
            self.n_qubits = n_qubits
            self.n_layers = n_layers
            device = qml.device("default.qubit", wires=n_qubits)

            @qml.qnode(device, interface="tf", diff_method="backprop")
            def circuit(features, weights):
                qml.AngleEmbedding(features, wires=range(n_qubits))
                qml.StronglyEntanglingLayers(weights, wires=range(n_qubits))
                return [qml.expval(qml.PauliZ(wire)) for wire in range(n_qubits)]

            self._circuit = circuit

        def build(self, input_shape):
            self.quantum_weights = self.add_weight(
                name="quantum_weights",
                shape=(self.n_layers, self.n_qubits, 3),
                initializer="random_uniform",
                trainable=True,
            )
            super().build(input_shape)

        def compute_output_shape(self, input_shape):
            return (input_shape[0], self.n_qubits)

        def call(self, inputs):
            inputs = tf.convert_to_tensor(inputs)

            def evaluate_one(features):
                measurements = self._circuit(
                    features,
                    tf.convert_to_tensor(self.quantum_weights),
                )
                return tf.cast(tf.stack(measurements), tf.float32)

            return tf.map_fn(
                evaluate_one,
                inputs,
                fn_output_signature=tf.TensorSpec(
                    shape=(self.n_qubits,),
                    dtype=tf.float32,
                ),
            )

        def get_config(self):
            config = super().get_config()
            config.update({
                "n_qubits": self.n_qubits,
                "n_layers": self.n_layers,
            })
            return config

    return PennyLaneQuantumLayer


def get_keras_model(organ_id: str, ckpt_path: Path):
    """
    Load (or return cached) TensorFlow/Keras model.
    Raises ModelNotAvailableError if checkpoint is missing or load fails.
    """
    global _KERAS_MODELS
    organ_id = organ_id.lower()

    if organ_id in _KERAS_MODELS and _KERAS_MODELS[organ_id] is not None:
        return _KERAS_MODELS[organ_id]

    _check_checkpoint(organ_id, ckpt_path, model_kind="Keras/TensorFlow")

    try:
        import tensorflow as tf
        custom_objects = {}
        if organ_id == "brain":
            quantum_layer = _get_brain_quantum_layer(tf)
            custom_objects = {
                "PennyLaneQuantumLayer": quantum_layer,
                "HQ2CL>PennyLaneQuantumLayer": quantum_layer,
            }

        try:
            model = tf.keras.models.load_model(
                str(ckpt_path),
                compile=False,
                custom_objects=custom_objects,
            )
        except Exception:
            patched_file = _clean_keras_quantization_config(ckpt_path)
            model = tf.keras.models.load_model(
                str(patched_file),
                compile=False,
                custom_objects=custom_objects,
            )

        print(f"[Keras] Model loaded for {organ_id} from {ckpt_path}")
        _KERAS_MODELS[organ_id] = model
        return model
    except Exception as e:
        raise ModelNotAvailableError(
            f"Failed to load Keras model for {organ_id} from {ckpt_path}: {e}"
        )


def run_inference(model: torch.nn.Module, img_tensor: torch.Tensor) -> float:
    """Run model inference on a single image tensor and return probability float."""
    model.eval()
    if img_tensor.dim() == 3:
        img_tensor = img_tensor.unsqueeze(0)
    with torch.no_grad():
        output = model(img_tensor.to(DEVICE))
        prob   = float(output.item())
    return prob


def compute_image_perturbation(img_bytes: bytes) -> float:
    """Calculate small scan-quality perturbation from image intensity and contrast."""
    if not img_bytes:
        return 0.0
    try:
        nparr = np.frombuffer(img_bytes, np.uint8)
        img   = cv2.imdecode(nparr, cv2.IMREAD_GRAYSCALE)
        if img is None:
            return 0.0

        h, w  = img.shape
        cy, cx = h // 2, w // 2
        roi   = img[
            max(0, cy - h // 4): min(h, cy + h // 4),
            max(0, cx - w // 4): min(w, cx + w // 4),
        ]

        roi_f32    = roi.astype(np.float32)
        brightness = float(np.mean(roi_f32)) / 255.0
        contrast   = float(np.std(roi_f32))  / 128.0
        lap_var    = float(cv2.Laplacian(roi_f32, cv2.CV_32F).var())
        sharpness  = float(np.tanh(lap_var / 800.0))

        raw = (brightness * 0.35 + contrast * 0.40 + sharpness * 0.25) - 0.50
        return float(np.clip(raw * 0.25, -0.12, 0.12))
    except Exception:
        return 0.0


def calibrated_prob(base_prob: float, img_bytes: bytes = None) -> float:
    """Apply scan-quality-based probability calibration."""
    perturb = compute_image_perturbation(img_bytes)
    return float(np.clip(base_prob + perturb, 0.05, 0.95))


def get_model_status() -> dict:
    """
    Check the presence of model checkpoints for all five organs.
    Returns structured information for the /api/status endpoint.
    When remote prediction is enabled, every organ is reported available
    because inference is delegated to the hosted prediction API.
    """
    remote = is_remote_enabled()
    status_map = {}
    for organ_id, cfg in ORGAN_REGISTRY.items():
        framework = cfg.get("framework", "tensorflow")
        path = _resolve_checkpoint_path(cfg, organ_id)
        is_available = remote or path.exists()

        classical_available = False
        if framework != "tensorflow" and "classical_checkpoint" in cfg:
            c_path = _resolve_classical_checkpoint_path(cfg, organ_id)
            classical_available = c_path.exists()

        status_map[organ_id] = {
            "id": organ_id,
            "display_name": cfg["display_name"],
            "modality": cfg["modality"],
            "framework": framework,
            "architecture": cfg.get("architecture", ""),
            "description": cfg.get("description", ""),
            "available": is_available,
            "classical_available": classical_available,
            "served_by": "remote-api" if remote else "local",
            "resolved_path": str(path),
            "model_path_hint": cfg.get("model_path_hint", str(path)),
            "classes": cfg["classes"],
            "input_shape": cfg.get("input_shape", (224, 224)),
        }
    return status_map


def predict_organ_tumor(organ_id: str, img_tensor: torch.Tensor,
                        img_bytes: bytes = None) -> dict:
    """
    Execute end-to-end inference for any of the five organ modalities.
    Returns:
        dict containing:
            - prediction: str (predicted class)
            - confidence: float (0.0 to 1.0)
            - probability: float (0.0 to 1.0)
            - class_probabilities: dict of class_name -> float
            - model: underlying model instance
            - organ_config: organ configuration dict
            - framework: 'tensorflow'
            - organ: organ_id

    Raises:
        ModelNotAvailableError: If model checkpoint is not found on disk.
    """
    organ_cfg  = get_organ_config(organ_id) or ORGAN_REGISTRY["brain"]
    framework  = organ_cfg.get("framework", "tensorflow")
    classes    = organ_cfg["classes"]

    # ─────────────────────────────────────────────────────────────
    # Remote prediction API (organ-apis).
    # Used when ORGAN_PREDICT_API_BASE is configured. If the remote
    # call fails and a local checkpoint exists, fall back to local
    # inference; otherwise surface a clear error.
    # ─────────────────────────────────────────────────────────────
    if img_bytes and is_remote_enabled():
        try:
            result = predict_organ_remote(organ_id, img_bytes)
            result["organ_config"] = organ_cfg
            return result
        except RemotePredictError as exc:
            if not _resolve_checkpoint_path(organ_cfg, organ_id).exists():
                raise ModelNotAvailableError(
                    f"Remote prediction API is unavailable and no local model "
                    f"was found for '{organ_id}': {exc}"
                )
            print(f"[Remote] Falling back to local model for {organ_id}: {exc}")

    # ─────────────────────────────────────────────────────────────
    # TensorFlow / Keras pipeline for all saved organ models.
    # ─────────────────────────────────────────────────────────────
    if framework == "tensorflow":
        ckpt_path = _resolve_checkpoint_path(organ_cfg, organ_id)
        model = get_keras_model(organ_id, ckpt_path)

        # Decode image from raw bytes
        nparr = np.frombuffer(img_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is None:
            raise ValueError(f"Failed to decode image bytes for {organ_id} inference.")
        img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)

        input_shape = organ_cfg.get("input_shape", (224, 224))
        img = cv2.resize(img, input_shape)
        img = img.astype(np.float32)

        img /= float(organ_cfg.get("input_divisor", 1.0))

        img_batch = np.expand_dims(img, axis=0)
        preds = model.predict(img_batch, verbose=0)[0]

        pred_idx = int(np.argmax(preds))
        confidence = float(preds[pred_idx])
        predicted_class = classes[pred_idx] if pred_idx < len(classes) else str(pred_idx)

        # Full probability distribution
        class_probs = {}
        for idx, cls_name in enumerate(classes):
            if idx < len(preds):
                class_probs[cls_name] = round(float(preds[idx]), 4)

        return {
            "probability":         confidence,
            "confidence":          confidence,
            "prediction":          predicted_class,
            "class_probabilities": class_probs,
            "model":               model,
            "organ_config":        organ_cfg,
            "framework":           "tensorflow",
            "organ":               organ_id,
        }

    # ─────────────────────────────────────────────────────────────
    # Legacy PyTorch fallback for configurations without a Keras model.
    # ─────────────────────────────────────────────────────────────
    model      = get_hybrid_model(organ_id)   # Raises ModelNotAvailableError if missing
    base_prob  = run_inference(model, img_tensor)
    prob       = calibrated_prob(base_prob, img_bytes) if img_bytes else base_prob

    threshold  = 0.5
    prediction = classes[1] if prob >= threshold else classes[0]
    confidence = prob if prob >= threshold else (1.0 - prob)

    class_probs = {
        classes[0]: round(1.0 - prob, 4),
        classes[1]: round(prob, 4),
    }

    return {
        "probability":         prob,
        "confidence":          confidence,
        "prediction":          prediction,
        "class_probabilities": class_probs,
        "model":               model,
        "organ_config":        organ_cfg,
        "framework":           "pytorch",
        "organ":               organ_id,
    }
