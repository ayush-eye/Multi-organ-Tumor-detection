import React from 'react';
import MedicalDisclaimer from '../components/MedicalDisclaimer';

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8 space-y-8">
      <div>
        <h1 className="text-4xl font-extrabold text-white">About HQ2CL</h1>
        <p className="text-slate-400 text-sm mt-1">
          Hybrid Quantum-Classical Machine Learning Platform for Multi-Organ Tumor Detection
        </p>
      </div>

      <div className="glass-card p-6 md:p-8 space-y-6 text-slate-300 leading-relaxed text-sm">
        <div>
          <h2 className="text-xl font-bold text-white mb-2">Executive Summary</h2>
          <p>
            <strong className="text-quantum-300">HQ2CL</strong> is a multi-organ tumor analysis platform engineered to combine
            state-of-the-art classical computer vision with variational quantum circuits (VQCs). Medical imaging datasets
            frequently present subtle contrast gradients, micro-calcifications, and high-dimensional correlations where classical
            architectures risk overfitting or missing nuanced pathological features. By projecting latent feature representations
            into Hilbert space via parameterized quantum state rotations, HQ2CL investigates quantum computational advantage for clinical diagnostics.
          </p>
        </div>

        <div className="border-t border-white/5" />

        <div>
          <h2 className="text-xl font-bold text-quantum-400 mb-2">Algorithmic Foundation</h2>
          <p>
            The core architecture leverages a dual-phase hybrid pipeline built on PyTorch and PennyLane:
          </p>
          <ul className="list-disc pl-5 mt-2 space-y-1.5 text-slate-400">
            <li>
              <strong className="text-white">Classical Feature Extraction:</strong> Deep convolutional backbones (pretrained ResNet-18) compress high-resolution clinical scans (224×224) into a 128-dimensional latent vector.
            </li>
            <li>
              <strong className="text-white">Quantum Compression & MLP:</strong> The 128-D embedding is reduced via dense linear layers to a compact 8-dimensional parameter space.
            </li>
            <li>
              <strong className="text-white">Variational Quantum Circuit (VQC):</strong> Dense AngleEmbedding (RY and RX unitary gates) encodes features across a 4-qubit register. Three layers of StronglyEntanglingLayers create full-rank bipartite entanglement.
            </li>
            <li>
              <strong className="text-white">Quantum Expectation Measurement:</strong> Expectation values of Pauli-Z operators on all qubits are measured and passed to a linear classification head.
            </li>
          </ul>
        </div>

        <div className="border-t border-white/5" />

        <div>
          <h2 className="text-xl font-bold text-quantum-400 mb-2">Multi-Organ Modality Coverage</h2>
          <p>
            The platform provides end-to-end inference and explainability across five clinical organ modalities:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 text-xs font-mono">
            <div className="p-3 rounded-lg bg-white/[0.02] border border-white/5">
              <span className="text-purple-400 font-bold block">1. Brain (MRI)</span>
              <span>Modality: T1/T2/FLAIR MRI | Binary Detection</span>
            </div>
            <div className="p-3 rounded-lg bg-white/[0.02] border border-white/5">
              <span className="text-cyan-400 font-bold block">2. Lung (CT)</span>
              <span>Modality: High-Res Chest CT | Nodule/Tumor Detection</span>
            </div>
            <div className="p-3 rounded-lg bg-white/[0.02] border border-white/5">
              <span className="text-pink-400 font-bold block">3. Breast (Mammography)</span>
              <span>Modality: Digital Mammography | Benign vs. Malignant</span>
            </div>
            <div className="p-3 rounded-lg bg-white/[0.02] border border-white/5">
              <span className="text-amber-400 font-bold block">4. Liver (CT)</span>
              <span>Modality: Abdominal CT | 5-Class Lesion Classification</span>
            </div>
            <div className="p-3 rounded-lg bg-white/[0.02] border border-white/5 sm:col-span-2">
              <span className="text-emerald-400 font-bold block">5. Skin (Dermoscopy)</span>
              <span>Modality: Polarized Dermoscopy | 11-Class Dermatological Diagnosis</span>
            </div>
          </div>
        </div>

        <div className="border-t border-white/5" />

        <div>
          <h2 className="text-xl font-bold text-white mb-2">Clinical Explainability & Reporting</h2>
          <p>
            Trust and interpretability are paramount in AI healthcare. HQ2CL integrates:
          </p>
          <ul className="list-disc pl-5 mt-2 space-y-1 text-slate-400">
            <li><strong className="text-white">Grad-CAM:</strong> Gradient-weighted Class Activation Mapping highlighting anatomical regions dictating model outputs.</li>
            <li><strong className="text-white">Differential Class Breakdown:</strong> Softmax probability distributions for multi-class diagnostics.</li>
            <li><strong className="text-white">Automated PDF Documentation:</strong> Generation of professional, downloadable clinical analysis reports with patient scans and timestamps.</li>
          </ul>
        </div>

        <MedicalDisclaimer />
      </div>
    </div>
  );
}
