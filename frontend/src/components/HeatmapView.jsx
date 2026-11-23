import { useState } from 'react';

/**
 * HeatmapView
 * Displays the original medical scan alongside the Grad-CAM activation heatmap.
 *
 * Props:
 *   originalSrc  string  — data URI or URL of original preprocessed scan
 *   heatmapSrc   string  — base64 data URI of Grad-CAM PNG from backend (optional)
 *   modality     string  — 'MRI' | 'CT' | 'Mammography' | 'Dermoscopy'
 */
export default function HeatmapView({ originalSrc, heatmapSrc, modality = 'Scan' }) {
  const [showHeatmap, setShowHeatmap] = useState(Boolean(heatmapSrc));

  if (!originalSrc && !heatmapSrc) return null;

  return (
    <div id="heatmap-view" className="w-full space-y-3">
      {/* Header and Toggle */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-sm font-semibold text-slate-200 block">
            Visual Explainability (Grad-CAM)
          </span>
          <span className="text-xs text-slate-500">
            {heatmapSrc
              ? 'Feature activation overlay highlighting diagnostic regions of interest'
              : `Input ${modality} visualization`}
          </span>
        </div>

        {heatmapSrc ? (
          <div className="flex items-center gap-1 bg-void-800 border border-white/5 rounded-lg p-1">
            <button
              id="heatmap-toggle-original"
              onClick={() => setShowHeatmap(false)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                !showHeatmap
                  ? 'bg-quantum-500/20 text-quantum-300 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Original {modality}
            </button>
            <button
              id="heatmap-toggle-gradcam"
              onClick={() => setShowHeatmap(true)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                showHeatmap
                  ? 'bg-quantum-500/20 text-quantum-300 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Grad-CAM Overlay
            </button>
          </div>
        ) : (
          <span className="text-[11px] text-slate-500 bg-white/5 border border-white/10 px-2.5 py-1 rounded-md font-mono">
            Direct Feature Mapping
          </span>
        )}
      </div>

      {/* Image display viewport */}
      <div className="relative rounded-xl overflow-hidden border border-quantum-500/20
                      bg-void-900 aspect-square max-h-72 w-full flex items-center justify-center shadow-inner">
        {showHeatmap && heatmapSrc ? (
          <img
            id="heatmap-image"
            src={heatmapSrc}
            alt="Grad-CAM attention heatmap"
            className="w-full h-full object-contain animate-fade-in"
          />
        ) : (
          <img
            id="original-scan-image"
            src={originalSrc}
            alt={`Original ${modality} scan`}
            className="w-full h-full object-contain animate-fade-in"
          />
        )}

        {/* Viewport label pill */}
        <div className="absolute top-3 right-3">
          <span className={`text-xs px-2.5 py-1 rounded-md font-mono backdrop-blur-md ${
            showHeatmap && heatmapSrc
              ? 'bg-quantum-purple/80 text-white border border-white/20'
              : 'bg-void-950/80 text-slate-300 border border-white/10'
          }`}>
            {showHeatmap && heatmapSrc ? 'Grad-CAM Attention' : `${modality} Input`}
          </span>
        </div>
      </div>

      {/* Interpretation helper */}
      {heatmapSrc && showHeatmap ? (
        <p className="text-xs text-slate-500 text-center flex items-center justify-center gap-2">
          <span>🔴 Warm regions (Red/Yellow) = High weight in quantum-classical decision</span>
        </p>
      ) : !heatmapSrc ? (
        <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/5 text-[11px] text-slate-500 flex items-center gap-2">
          <span>ℹ️</span>
          <span>Grad-CAM gradient backpropagation is generated for PyTorch convolutional backbones. TensorFlow inference runs via optimized layer-wise extraction.</span>
        </div>
      ) : null}
    </div>
  );
}
