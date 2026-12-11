import React from 'react';
import ConfidenceMeter from './ConfidenceMeter';
import HeatmapView from './HeatmapView';
import MedicalDisclaimer from './MedicalDisclaimer';
import axios from 'axios';
import toast from 'react-hot-toast';

/**
 * ResultCard
 * Polished diagnostic inference display card supporting all 5 organ modalities.
 *
 * Props:
 *   result: {
 *     prediction: string
 *     confidence: number (0-1)
 *     raw_prob: number
 *     class_probabilities?: Record<string, number>
 *     gradcam?: string | null (base64)
 *     model: string
 *     organ?: string
 *     framework?: string
 *   }
 *   previewSrc: string (data URI of scan)
 *   onReset: () => void
 *   organColor: string
 *   organId: string
 *   modality: string
 */
export default function ResultCard({
  result,
  previewSrc,
  onReset,
  organColor = '#00d4ff',
  organId = 'brain',
  modality = 'Scan',
}) {
  const NORMAL_LABELS = [
    'no tumor',
    'normal',
    'benign',
    'healthy',
    'normal skin',
    'benign tissue',
  ];

  const predictionLower = (result.prediction || '').toLowerCase();
  const isAnomaly = !NORMAL_LABELS.some((nl) => predictionLower === nl);

  const classProbabilities = result.class_probabilities || {};
  const hasMultiClass = Object.keys(classProbabilities).length > 2;

  // Sorted list of classes by probability descending
  const sortedClasses = Object.entries(classProbabilities).sort(
    ([, a], [, b]) => b - a
  );

  return (
    <div
      id="result-card"
      className="glass-card p-6 md:p-8 space-y-6 animate-slide-up"
      style={{ borderColor: `${organColor}35` }}
    >
      {/* Result Status Banner */}
      <div className="flex flex-col items-center gap-3 py-2 text-center">
        <div className="text-5xl animate-float">
          {isAnomaly ? '⚠️' : '🛡️'}
        </div>

        <span
          className={
            isAnomaly
              ? 'badge-tumor text-base md:text-lg px-6 py-2 shadow-lg'
              : 'badge-healthy text-base md:text-lg px-6 py-2 shadow-lg'
          }
        >
          {isAnomaly ? '🔴 Pathological Anomaly Detected' : '🟢 Within Normal Limits'}
        </span>

        <div className="space-y-1">
          <p className="text-xl md:text-2xl font-bold font-display text-white">
            {result.prediction}
          </p>
          <p className="text-slate-400 text-xs md:text-sm max-w-md mx-auto">
            {isAnomaly
              ? `The ${result.framework === 'tensorflow' ? 'deep CNN' : 'hybrid quantum-classical'} model identified patterns characteristic of ${result.prediction}. Clinical correlation is advised.`
              : `No structural or pathological indicators of tumor detected in this ${modality} scan.`}
          </p>
        </div>
      </div>

      <div className="border-t border-white/10" />

      {/* Confidence Gauge */}
      <ConfidenceMeter confidence={result.confidence} isTumor={isAnomaly} />

      {/* Multi-Class Probability Breakdown if available */}
      {hasMultiClass && (
        <div className="space-y-3 p-4 rounded-xl bg-white/[0.02] border border-white/5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold text-slate-300">Differential Class Distribution</span>
            <span>{sortedClasses.length} Target Classes</span>
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {sortedClasses.map(([clsName, prob]) => {
              const isSelected = clsName.toLowerCase() === predictionLower;
              const pct = (prob * 100).toFixed(1);
              return (
                <div key={clsName} className="space-y-1">
                  <div className="flex justify-between text-xs font-mono">
                    <span className={isSelected ? 'text-quantum-300 font-bold' : 'text-slate-400'}>
                      {clsName} {isSelected && '✓'}
                    </span>
                    <span className={isSelected ? 'text-quantum-300 font-bold' : 'text-slate-500'}>
                      {pct}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-void-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: isSelected ? organColor : '#475569',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="border-t border-white/10" />

      {/* Heatmap / Grad-CAM visualizer */}
      <HeatmapView
        originalSrc={previewSrc}
        heatmapSrc={result.gradcam}
        modality={modality}
      />

      <div className="border-t border-white/10" />

      {/* Technical metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="metric-card">
          <span className="text-[11px] text-slate-400 uppercase tracking-wide">
            Model Output
          </span>
          <span className="text-base font-bold font-mono text-white">
            {(result.raw_prob * 100).toFixed(2)}%
          </span>
        </div>
        <div className="metric-card">
          <span className="text-[11px] text-slate-400 uppercase tracking-wide">
            Class Selection
          </span>
          <span className="text-base font-bold font-mono text-slate-300">
            {hasMultiClass ? 'Highest probability' : '50% threshold'}
          </span>
        </div>
        <div className="metric-card col-span-2 sm:col-span-1">
          <span className="text-[11px] text-slate-400 uppercase tracking-wide">
            Framework
          </span>
          <span className="text-base font-bold font-mono text-quantum-400">
            {organId === 'brain' ? 'TensorFlow / Keras + PennyLane' : 'TensorFlow / Keras'}
          </span>
        </div>
      </div>

      {/* Model info banner */}
      <div className="rounded-xl bg-void-900/80 border border-white/10 px-4 py-3 text-xs text-slate-400 font-mono flex items-center justify-between">
        <div className="truncate mr-2">
          <span className="text-quantum-400 font-semibold">PIPELINE:</span> {result.model}
        </div>
        <span className="text-slate-500 text-[11px] uppercase tracking-wider shrink-0">
          HQ2CL
        </span>
      </div>

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          id="result-reset-button"
          onClick={onReset}
          className="flex-1 btn-outline justify-center py-2.5 text-sm"
        >
          ← Analyze Another Scan
        </button>
        <button
          id="result-download-button"
          onClick={async () => {
            try {
              toast.loading('Compiling verified clinical report...', { id: 'pdf-toast' });
              const response = await fetch(previewSrc);
              const blob = await response.blob();
              const file = new File([blob], `${organId}_scan.jpg`, { type: blob.type });

              const formData = new FormData();
              formData.append('file', file);
              formData.append('organ', organId);

              const res = await axios.post('/report', formData, {
                responseType: 'blob',
                headers: { 'Content-Type': 'multipart/form-data' },
              });

              const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
              const a = document.createElement('a');
              a.href = url;
              a.download = `${organId}_tumor_report.pdf`;
              a.click();
              URL.revokeObjectURL(url);

              toast.success('PDF report downloaded successfully!', { id: 'pdf-toast' });
            } catch (error) {
              console.error(error);
              toast.error('Failed to generate PDF report', { id: 'pdf-toast' });
            }
          }}
          className="flex-1 btn-quantum justify-center py-2.5 text-sm"
        >
          ↓ Download PDF Diagnostic Report
        </button>
      </div>

      <MedicalDisclaimer type={result.confidence < 0.65 ? 'low_confidence' : 'standard'} />
    </div>
  );
}
