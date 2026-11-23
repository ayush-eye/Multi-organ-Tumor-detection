# ⚛️ HQ2CL — Hybrid Quantum-Classical Multi-Organ Tumor Analysis Platform

[![Python Version](https://img.shields.io/badge/python-3.10%20%7C%203.11%20%7C%203.12-blue)](https://www.python.org/)
[![Framework](https://img.shields.io/badge/framework-PyTorch%20%7C%20PennyLane%20%7C%20TensorFlow-orange)](https://pennylane.ai/)
[![Frontend](https://img.shields.io/badge/frontend-React%2018%20%7C%20TailwindCSS%20%7C%20Vite-cyan)](https://vitejs.dev/)
[![Status](https://img.shields.io/badge/status-Production%20%26%20Evaluation%20Ready-emerald)](#)
[![License](https://img.shields.io/badge/license-Academic%20Research-purple)](#)

---

## 📖 System Overview

**HQ2CL** (*Hybrid Quantum-Classical Classifier for Multi-Organ Oncology*) is a multi-organ tumor analysis and computer-aided diagnosis (CAD) platform.

By coupling classical Convolutional Neural Networks (CNNs) for robust feature extraction with Variational Quantum Circuits (VQCs) simulated via PennyLane, HQ2CL maps high-dimensional latent representations into quantum state space via AngleEmbedding and StronglyEntanglingLayers to improve diagnostic boundary separation.

The platform provides unified interfaces, preprocessing pipelines, inference engines, visual Grad-CAM explainability, and automated clinical PDF reporting across **five clinical organ systems**:
1. 🧠 **Brain**: Binary tumor detection from axial T1/T2/FLAIR MRI scans.
2. 🫁 **Lung**: Binary pulmonary nodule & carcinoma detection from axial chest CT.
3. 🎗️ **Breast**: Binary benign vs. malignant classification from digital mammograms.
4. 🫀 **Liver**: 5-class differential pathological categorization from abdominal CT.
5. 🔬 **Skin**: 11-class fine-grained dermatological lesion classification from dermoscopy.

---

## 🏛️ Architecture Overview

```
                      ┌───────────────────────────────────────┐
                      │       Clinical Medical Scan Input     │
                      │  (MRI / CT / Mammogram / Dermoscopy)  │
                      └──────────────────┬────────────────────┘
                                         │
                   ┌─────────────────────┴─────────────────────┐
                   │                                           │
         [PyTorch Quantum Pipeline]                 [TensorFlow Pipeline]
         (Brain, Lung, Breast)                         (Liver, Skin)
                   │                                           │
                   ▼                                           ▼
      ┌─────────────────────────┐                 ┌─────────────────────────┐
      │   Adaptive Preprocessing│                 │   Tensor Preprocessing  │
      │  (CLAHE, Pad-Resize,    │                 │  (Channel Alignment,    │
      │   Gaussian Filtering)   │                 │   Rescaling & Normalize)│
      └────────────┬────────────┘                 └────────────┬────────────┘
                   │                                           │
                   ▼                                           ▼
      ┌─────────────────────────┐                 ┌─────────────────────────┐
      │  Classical CNN Backbone │                 │ MobileNetV2 / Deep CNN  │
      │  (ResNet-18, 128 Feats) │                 │ (Pretrained ImageNet/   │
      └────────────┬────────────┘                 │  Custom Multi-Stage CNN)│
                   │                               └────────────┬────────────┘
                   ▼                                           │
      ┌─────────────────────────┐                              │
      │ Quantum Linear MLP (8)  │                              │
      └────────────┬────────────┘                              │
                   │                                           │
                   ▼                                           │
      ┌─────────────────────────┐                              │
      │ PennyLane 4-Qubit VQC   │                              │
      │ • Dense AngleEmbedding  │                              │
      │ • 3 Entangling Layers   │                              │
      │ • Pauli-Z Expectation   │                              │
      └────────────┬────────────┘                              │
                   │                                           │
                   ▼                                           ▼
      ┌─────────────────────────┐                 ┌─────────────────────────┐
      │  Quantum Classification │                 │  Softmax Probability    │
      │  (Probability [0, 1])   │                 │  Distribution (5 / 11)  │
      └────────────┬────────────┘                 └────────────┬────────────┘
                   │                                           │
                   └─────────────────────┬─────────────────────┘
                                         │
                                         ▼
                   ┌───────────────────────────────────────────┐
                   │     Unified Prediction & Explainability   │
                   │  • Qualitative Confidence Score Meter     │
                   │  • Grad-CAM Spatial Heatmap Overlay       │
                   │  • Automated PDF Clinical Documentation   │
                   └───────────────────────────────────────────┘
```

---

## 📂 Model Checkpoints & Directory Placement

HQ2CL employs dynamic, hot-pluggable model loading. The application starts cleanly regardless of whether all weights files are present on disk. When a model file is placed into its designated directory, the corresponding organ activates automatically without server restart.

### Required Model Files & Target Paths

| Organ | Modality | Target Filename | Required File Path | Framework | Architecture | Current Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Brain** | MRI | `best_hybrid_quantum.pth` | `checkpoints/best_hybrid_quantum.pth` | PyTorch | ResNet-18 + 4-qubit VQC | ✅ **Model Active** |
| **Brain** *(Classical)* | MRI | `best_classical_cnn.pth` | `checkpoints/best_classical_cnn.pth` | PyTorch | ResNet-18 Baseline | ✅ **Model Active** |
| **Lung** | CT | `best_classical_cnn_lung.keras` | `models/lung/best_classical_cnn_lung.keras` | TensorFlow | Custom CNN (6 Classes) | ✅ **Model Active** |
| **Breast** | Mammogram | `best_hybrid_breast.pth` | `checkpoints/best_hybrid_breast.pth` | PyTorch | ResNet-18 + 4-qubit VQC | ⏳ *Awaiting File* |
| **Liver** | CT | `mobilenetv2_liver_final_patched.keras` | `models/liver/mobilenetv2_liver_final_patched.keras` | TensorFlow | MobileNetV2 (5 Classes) | ✅ **Model Active** |
| **Skin** | Dermoscopy | `skin_disease_CNN_11_classes_zipped.keras` | `models/skin/skin_disease_CNN_11_classes_zipped.keras` | TensorFlow | Deep CNN (11 Classes) | ✅ **Model Active** |

> 💡 **Fallback Resolution:** The engine additionally checks `models/<organ_id>/<filename>` for `.pth` files. If you place `best_hybrid_quantum.pth` in `models/brain/` or `checkpoints/`, both will be discovered automatically.

---

## 📁 Repository Structure

```
quantum_multiorgan/
├── backend/
│   ├── app.py                      # Flask backend API server (port 5000)
│   ├── organ_config.py             # Central organ registry & metadata
│   ├── modules/
│   │   ├── organ_manager.py        # Dynamic model loading, inference & health checks
│   │   ├── brain/                  # Brain MRI module (config, Grad-CAM, preprocessing)
│   │   ├── lung/                   # Lung CT module (config, Grad-CAM, preprocessing)
│   │   ├── breast/                 # Breast Mammography module (config, preprocessing)
│   │   ├── liver/                  # Liver CT module (config, multi-class mapping)
│   │   └── skin/                   # Skin Dermoscopy module (config, 11-class mapping)
│   ├── model/
│   │   ├── cnn.py                  # ResNet-18 PyTorch feature extractor
│   │   ├── quantum.py              # PennyLane 4-qubit Variational Quantum Circuit
│   │   └── hybrid.py               # Combined HybridModel definition
│   └── utils/
│       ├── preprocess.py           # Image preprocessing pipeline (CLAHE, blur, resize)
│       └── dataset_loader.py       # PyTorch datasets and batch loaders
│
├── frontend/                       # Modern React 18 + TailwindCSS + Vite SPA
│   ├── src/
│   │   ├── components/             # Reusable UI components
│   │   │   ├── Navbar.jsx          # Header with branding and mobile menu
│   │   │   ├── OrganCard.jsx       # Interactive organ modality card
│   │   │   ├── OrganSelector.jsx   # 5-organ grid selector with live telemetry
│   │   │   ├── ResultCard.jsx      # Diagnostic display & class breakdown
│   │   │   ├── ConfidenceMeter.jsx # Confidence gauge with qualitative tiers
│   │   │   ├── HeatmapView.jsx     # Side-by-side Grad-CAM attention visualizer
│   │   │   ├── UploadZone.jsx      # Drag-and-drop file uploader
│   │   │   └── StatusBadge.jsx     # Live model readiness badge
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx   # Main platform landing & system telemetry
│   │   │   ├── AnalysisPage.jsx    # Scan upload & inference initiation
│   │   │   ├── AnalysisResultPage.jsx # Result review & clinical export
│   │   │   ├── HistoryPage.jsx     # Session history, filtering & JSON export
│   │   │   ├── ModelsPage.jsx      # Full architectural specs & file guides
│   │   │   └── AboutPage.jsx       # Academic methodology documentation
│   │   └── config/
│   │       └── organs.js           # Frontend organ definitions & styling
│   └── dist/                       # Production frontend build (served by Flask)
│
├── checkpoints/                    # PyTorch .pth model checkpoints directory
├── models/                         # TensorFlow .keras models directory
├── logs/                           # Evaluation metrics, training history & plots
├── docs/                           # Architecture guides and implementation plans
├── scripts/                        # Utility maintenance scripts
├── requirements.txt                # Python backend dependencies
└── README.md                       # Documentation
```

---

## ⚡ Quick Start & Setup

### 1. Environment Requirements
- **Python:** 3.10, 3.11, or 3.12
- **Node.js:** 18.x or 20.x
- **Operating System:** Windows, Linux, or macOS

### 2. Python Backend Setup
```bash
# Clone or navigate to the project directory
cd quantum_multiorgan

# Create and activate a virtual environment
python -m venv venv
# Windows:
venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Frontend Build Setup
```bash
# Navigate to the frontend directory
cd frontend

# Install Node dependencies
npm install

# Build the production bundle
npm run build
cd ..
```

### 4. Running the Application
The backend serves both the REST API endpoints and the built React frontend application from a single entry point:

```bash
# From the project root:
python backend/app.py
```
Open your browser and navigate to:
```
http://127.0.0.1:5000
```

> 💻 **Developer Mode (Optional):** If you wish to make live modifications to React code with hot-module replacement (HMR), run Vite in a separate terminal:
> ```bash
> cd frontend
> npm run dev
> # Access at: http://localhost:5173
> ```

---

## 📡 API Reference

| Method | Endpoint | Description | Request Payload | Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/health` | Server heartbeat & device status | None | `{"status": "ok", "device": "cuda/cpu", "models_present": {...}}` |
| `GET` | `/api/status` | Live checkpoint presence for all 5 organs | None | `{"status": "success", "models": {...}}` |
| `GET` | `/api/organs` | Registry of all supported modalities | None | `{"status": "success", "organs": [...]}` |
| `POST` | `/api/analyze` | Run inference on uploaded scan | `multipart/form-data`: `file`, `organ` | `{"prediction": str, "confidence": float, "class_probabilities": {...}, "gradcam": base64}` |
| `POST` | `/compare` | Compare Hybrid VQC vs. Classical CNN | `multipart/form-data`: `file`, `organ` | `{"hybrid": {...}, "classical": {...}}` |
| `POST` | `/report` | Generate downloadable PDF medical report | `multipart/form-data`: `file`, `organ` | PDF binary blob (`application/pdf`) |
| `GET` | `/circuit` | PennyLane quantum circuit metadata | None | `{"n_qubits": 4, "n_layers": 3, "circuit_diagram": "..."}` |

---

## 🔬 Clinical Diagnostic Classes

| Organ | Modality | Output Classes | Normal Reference |
| :--- | :--- | :--- | :--- |
| **Brain** | MRI | `No Tumor`, `Tumor` | `No Tumor` |
| **Lung** | CT (6 Classes) | `Adenocarcinoma`, `Benign`, `Large Cell Carcinoma`, `Normal`, `Small Cell Carcinoma`, `Squamous Cell Carcinoma` | `Normal` |
| **Breast** | Mammography | `Benign`, `Malignant Breast Tumor` | `Benign` |
| **Liver** | CT (5 Classes) | `Angiosarcoma`, `Cholangiocarcinoma`, `Healthy`, `Hemangioma`, `Hepatocellular_Carcinoma` | `Healthy` |
| **Skin** | Dermoscopy (11 Classes) | `Eczema`, `Melanoma`, `Atopic Dermatitis`, `Basal Cell Carcinoma`, `Melanocytic Nevi`, `Benign Keratosis-like Lesions`, `Psoriasis/Lichen Planus`, `Seborrheic Keratoses`, `Tinea/Ringworm/Candidiasis`, `Warts/Molluscum/Viral Infections`, `Normal Skin` | `Normal Skin` |

---

## 🛡️ Medical Disclaimer
This software is an academic research prototype developed for educational and experimental evaluation of Quantum Machine Learning (QML) in medical imaging. It is **not** an FDA/CE-cleared medical device and must **not** be used as a primary diagnostic tool in clinical decision-making. Always consult certified radiologists and medical professionals.
