import React, { useState, useEffect } from 'react';
import { ORGANS } from '../config/organs';
import StatusBadge from '../components/StatusBadge';
import api from '../lib/api';
import toast from 'react-hot-toast';

export default function ModelsPage() {
  const organsList = Object.values(ORGANS);
  const [modelStatus, setModelStatus] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/status')
      .then((res) => {
        if (res.data?.models) {
          setModelStatus(res.data.models);
        }
      })
      .catch((err) => {
        console.warn('Failed to fetch /api/status:', err);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 sm:px-6 lg:px-8 space-y-10">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-quantum-500/10 border border-quantum-500/20 text-xs font-mono text-quantum-400">
          HQ2CL Model Specifications & Weights Directory
        </div>
        <h1 className="text-4xl font-extrabold text-white">Model Architectures & Checkpoints</h1>
        <p className="text-base text-slate-400 max-w-2xl mx-auto">
          Comprehensive registry of all five integrated organ pipelines, detailing neural network backbones,
          quantum circuit parameters, and target model weight paths.
        </p>
      </div>

      {/* Model Cards */}
      <div className="space-y-6">
        {organsList.map((organ) => {
          const backendInfo = modelStatus[organ.id] || {};
          const isAvailable = Boolean(backendInfo.available);
          const resolvedPath = backendInfo.resolved_path || organ.modelPathHint;

          return (
            <div
              key={organ.id}
              className="glass-card p-6 border-l-4 transition-all"
              style={{ borderLeftColor: organ.color }}
            >
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 pb-4 border-b border-white/5">
                <div className="flex items-center gap-3">
                  <span className="text-3xl p-2 rounded-xl bg-white/5 border border-white/10">
                    {organ.icon}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-2xl font-bold text-white">{organ.name}</h2>
                      <span className="text-xs px-2.5 py-0.5 rounded font-semibold" style={{ backgroundColor: `${organ.color}20`, color: organ.color }}>
                        {organ.modality}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">{organ.architecture}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <StatusBadge status={isAvailable ? 'ready' : 'missing'} />
                </div>
              </div>

              {/* Technical Specifications */}
              <div className="space-y-4">
                <p className="text-sm text-slate-300 leading-relaxed">
                  {organ.description}
                </p>

                {/* Architecture Pipeline Visualizer */}
                <div className="p-3.5 bg-void-950/80 rounded-xl border border-white/10 font-mono text-xs overflow-x-auto text-quantum-300">
                  {organ.id === 'breast' ? (
                    <div>
                      <span className="text-slate-500">Pipeline: </span>
                      Input (224×224 Ultrasound) → MobileNetV2 Feature Backbone (1280 features) → Dropout (0.2) → Linear Classifier → Softmax (3 Classes)
                    </div>
                  ) : organ.id === 'lung' ? (
                    <div>
                      <span className="text-slate-500">Pipeline: </span>
                      Input (224×224 CT) → Conv2D (32-64-128-256) → BatchNorm + MaxPool → GlobalAveragePooling2D → Dense(256/128) + Dropout → Softmax (6 Classes)
                    </div>
                  ) : organ.framework === 'pytorch' ? (
                    <div>
                      <span className="text-slate-500">Pipeline: </span>
                      Input ({organ.modality}) → ResNet18 Backbone (128 features) → MLP Projection (8) → 4-Qubit Variational Circuit (RY/RX + StronglyEntanglingLayers) → Binary Classifier
                    </div>
                  ) : organ.id === 'liver' ? (
                    <div>
                      <span className="text-slate-500">Pipeline: </span>
                      Input (224×224 CT) → MobileNetV2 Base (ImageNet Pretrained) → GlobalAveragePooling2D → Dense Layer → Softmax (5 Classes)
                    </div>
                  ) : (
                    <div>
                      <span className="text-slate-500">Pipeline: </span>
                      Input (224×224 Dermoscopy) → ResNet-18 Deep Convolutional Backbone → Dropout Regularization → Dense Softmax (11 Classes)
                    </div>
                  )}
                </div>

                {/* Specifics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-1">
                  <div className="p-3 rounded-lg bg-white/[0.02] border border-white/5 space-y-2">
                    <span className="font-semibold text-slate-300 block uppercase tracking-wider text-[11px]">
                      {organ.framework === 'pytorch' ? '⚛️ Quantum Circuit Parameters' : '🧠 Neural Network Parameters'}
                    </span>
                    {organ.framework === 'pytorch' ? (
                      <ul className="space-y-1 text-slate-400 font-mono">
                        <li>• Framework: PennyLane + PyTorch</li>
                        <li>• Device: default.qubit (State-Vector Simulator)</li>
                        <li>• Qubits: 4 | Encoding: AngleEmbedding (RY, RX)</li>
                        <li>• Entanglement: 3 StronglyEntanglingLayers (36 params)</li>
                      </ul>
                    ) : (
                      <ul className="space-y-1 text-slate-400 font-mono">
                        <li>• Framework: TensorFlow 2.x / Keras</li>
                        <li>• Classification Mode: Multi-Class Softmax</li>
                        <li>• Preprocessing: Automatic scaling & normalization</li>
                        <li>• Output Dimension: {organ.classes?.length || 5} Pathological Classes</li>
                      </ul>
                    )}
                  </div>

                  <div className="p-3 rounded-lg bg-white/[0.02] border border-white/5 space-y-2">
                    <span className="font-semibold text-slate-300 block uppercase tracking-wider text-[11px]">
                      📂 Checkpoint Weight File
                    </span>
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-slate-400">
                        <span>Expected Location:</span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(organ.modelPathHint);
                            toast.success('Path copied!');
                          }}
                          className="text-quantum-400 hover:text-quantum-300"
                        >
                          Copy
                        </button>
                      </div>
                      <div className="p-2 rounded bg-void-950 font-mono text-[11px] text-quantum-300 break-all select-all">
                        {organ.modelPathHint}
                      </div>
                      <div className="flex items-center gap-2 pt-1 text-[11px]">
                        <span className={isAvailable ? 'text-emerald-400 font-medium' : 'text-amber-400 font-medium'}>
                          {isAvailable ? '✓ File Verified on Disk' : '⏳ Awaiting Weights File'}
                        </span>
                        <span className="text-slate-600">·</span>
                        <span className="text-slate-400">Target classes: {organ.classes?.length}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Target Classes List */}
                <div className="pt-1">
                  <span className="text-[11px] text-slate-500 uppercase tracking-wider block mb-1.5">
                    Target Pathological Classes
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {organ.classes?.map((cls) => (
                      <span
                        key={cls}
                        className="px-2 py-0.5 rounded text-xs font-mono bg-white/5 border border-white/10 text-slate-300"
                      >
                        {cls}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
