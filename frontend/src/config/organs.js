/**
 * Centralized Configuration for All Supported Organs in HQ2CL
 * ============================================================
 * Defines the 5 clinical modalities and organ targets:
 *   1. Brain  - MRI (Hybrid Quantum-Classical ResNet-18 + VQC)
 *   2. Lung   - CT (Custom CNN - 6 Histopathology Classes)
 *   3. Breast - Digital Mammography (Hybrid Quantum-Classical ResNet-18 + VQC)
 *   4. Liver  - Abdominal CT (MobileNetV2 Deep CNN - 5 Classes)
 *   5. Skin   - Dermoscopy (Deep CNN - 11 Classes)
 */

export const ORGANS = {
  brain: {
    id: 'brain',
    name: 'Brain Tumor',
    modality: 'MRI',
    icon: '🧠',
    color: '#7c3aed',
    status: 'active',
    framework: 'pytorch',
    architecture: 'Hybrid ResNet-18 + 4-Qubit VQC',
    modelPathHint: 'models/brain/best_hybrid_quantum_brain.pth',
    classes: ['No Tumor', 'Tumor'],
    description: 'Binary detection of intracranial neoplasms from axial T1/T2/FLAIR magnetic resonance imaging.',
    sampleScanType: 'Axial T1/T2 MRI',
  },

  lung: {
    id: 'lung',
    name: 'Lung Cancer',
    modality: 'CT',
    icon: '🫁',
    color: '#06b6d4',
    status: 'active',
    framework: 'tensorflow',
    architecture: 'Custom CNN (6 Classes)',
    modelPathHint: 'models/lung/best_classical_cnn_lung.keras',
    classes: [
      'Adenocarcinoma',
      'Benign',
      'Large Cell Carcinoma',
      'Normal',
      'Small Cell Carcinoma',
      'Squamous Cell Carcinoma',
    ],
    description: 'Multi-class histopathology classification into adenocarcinoma, large/small cell carcinoma, squamous cell carcinoma, benign, and normal tissue.',
    sampleScanType: 'High-Resolution Chest CT / Histopathology',
  },

  breast: {
    id: 'breast',
    name: 'Breast Tumor',
    modality: 'Ultrasound',
    icon: '🎗️',
    color: '#ec4899',
    status: 'active',
    framework: 'pytorch',
    architecture: 'MobileNetV2 Deep CNN',
    modelPathHint: 'models/breast/BUSI_MobileNetV2_Model.pth',
    classes: ['Benign', 'Malignant', 'Normal'],
    description: 'Computer-aided categorization into Benign, Malignant, or Normal tissue from breast ultrasound scans.',
    sampleScanType: 'Breast Ultrasound (BUSI)',
  },

  liver: {
    id: 'liver',
    name: 'Liver Tumor',
    modality: 'CT',
    icon: '🫀',
    color: '#f59e0b',
    status: 'active',
    framework: 'tensorflow',
    architecture: 'MobileNetV2 Deep CNN',
    modelPathHint: 'models/liver/mobilenetv2_liver_final.keras',
    classes: [
      'Angiosarcoma',
      'Cholangiocarcinoma',
      'Healthy',
      'Hemangioma',
      'Hepatocellular_Carcinoma'
    ],
    description: 'Multi-class pathological categorization into 5 distinct liver lesion types from contrast-enhanced CT.',
    sampleScanType: 'Contrast Abdominal CT',
  },

  skin: {
    id: 'skin',
    name: 'Skin Lesion',
    modality: 'Dermoscopy',
    icon: '🔬',
    color: '#10b981',
    status: 'active',
    framework: 'tensorflow',
    architecture: 'ResNet-18 Deep CNN',
    modelPathHint: 'models/skin/skin_disease_ResNet18_11_classes.keras',
    classes: [
      'Eczema',
      'Melanoma',
      'Atopic Dermatitis',
      'Basal Cell Carcinoma',
      'Melanocytic Nevi',
      'Benign Keratosis-like Lesions',
      'Psoriasis/Lichen Planus',
      'Seborrheic Keratoses',
      'Tinea/Ringworm/Candidiasis',
      'Warts/Molluscum/Viral Infections',
      'Normal Skin',
    ],
    description: 'Fine-grained 11-class diagnostic classification of pigmented skin lesions from dermoscopic imaging.',
    sampleScanType: 'Polarized Dermoscopy',
  },
};

export const getOrganList = () => Object.values(ORGANS);
export const getOrganById = (id) => (id ? ORGANS[id.toLowerCase()] || null : null);
