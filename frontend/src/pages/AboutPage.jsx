import React from 'react';
import MedicalDisclaimer from '../components/MedicalDisclaimer';

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8 space-y-8">
      <div>
        <h1 className="text-4xl font-extrabold text-white">About HQ2CL</h1>
        <p className="text-slate-400 text-sm mt-1">
          Keras Multi-Organ Classification with a PennyLane Brain Model
        </p>
      </div>

      <div className="glass-card p-6 md:p-8 space-y-6 text-slate-300 leading-relaxed text-sm">
        <div>
          <h2 className="text-xl font-bold text-white mb-2">Executive Summary</h2>
          <p>
            <strong className="text-quantum-300">HQ2CL</strong> serves five saved Keras models for image classification across
            brain, lung, breast, liver, and skin modalities. The brain model combines a Keras ResNet-18 feature extractor with a
            six-qubit PennyLane circuit; the other four models use Keras CNN architectures.
          </p>
        </div>

        <div className="border-t border-white/5" />

        <div>
          <h2 className="text-xl font-bold text-quantum-400 mb-2">Model Architecture</h2>
          <p>
            The backend loads the matching <code className="text-quantum-300">.keras</code> file from
            <code className="text-quantum-300"> models/&lt;organ&gt;/</code> and runs its saved classification head:
          </p>
          <ul className="list-disc pl-5 mt-2 space-y-1.5 text-slate-400">
            <li>
              <strong className="text-white">Brain:</strong> Keras ResNet-18 features are projected to six angles and processed by a 6-qubit PennyLane layer with three StronglyEntanglingLayers.
            </li>
            <li>
              <strong className="text-white">Breast and liver:</strong> MobileNetV2-based Keras classifiers with three and five output classes, respectively.
            </li>
            <li>
              <strong className="text-white">Lung:</strong> A six-class Keras CNN with convolutional blocks, pooling, and dense classification layers.
            </li>
            <li>
              <strong className="text-white">Skin:</strong> A Keras ResNet-18 classifier with eleven output classes.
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
              <span>Modality: MRI | 2-Class Classification</span>
            </div>
            <div className="p-3 rounded-lg bg-white/[0.02] border border-white/5">
              <span className="text-cyan-400 font-bold block">2. Lung (Histopathology)</span>
              <span>Modality: Lung Histopathology | 6-Class Classification</span>
            </div>
            <div className="p-3 rounded-lg bg-white/[0.02] border border-white/5">
              <span className="text-pink-400 font-bold block">3. Breast (Ultrasound)</span>
              <span>Modality: Breast Ultrasound | 3-Class Classification</span>
            </div>
            <div className="p-3 rounded-lg bg-white/[0.02] border border-white/5">
              <span className="text-amber-400 font-bold block">4. Liver (CT)</span>
              <span>Modality: Liver CT | 5-Class Classification</span>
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
            The application presents model confidence and class probabilities and can generate a PDF report:
          </p>
          <ul className="list-disc pl-5 mt-2 space-y-1 text-slate-400">
            <li><strong className="text-white">Differential Class Breakdown:</strong> Softmax probability distributions for multi-class diagnostics.</li>
            <li><strong className="text-white">Automated PDF Documentation:</strong> Generation of professional, downloadable clinical analysis reports with patient scans and timestamps.</li>
          </ul>
        </div>

        <MedicalDisclaimer />
      </div>
    </div>
  );
}
