/**
 * ConfidenceMeter
 * Visual horizontal gauge displaying model prediction confidence
 * with qualitative categorization.
 */
export default function ConfidenceMeter({ confidence = 0, isTumor = false }) {
  const pct = Math.round(confidence * 100);

  let tier = 'High Confidence';
  let tierColor = 'text-emerald-400';
  if (pct < 65) {
    tier = 'Low Confidence / Ambiguous';
    tierColor = 'text-amber-400';
  } else if (pct < 80) {
    tier = 'Moderate Confidence';
    tierColor = 'text-blue-400';
  }

  return (
    <div id="confidence-meter" className="w-full space-y-2">
      <div className="flex justify-between items-baseline">
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-300 font-medium">Confidence Score</span>
          <span className={`text-xs px-2 py-0.5 rounded-full bg-white/5 border border-white/10 ${tierColor}`}>
            {tier}
          </span>
        </div>
        <span className={`text-2xl font-bold font-display ${isTumor ? 'text-tumor' : 'text-healthy'}`}>
          {pct}%
        </span>
      </div>

      {/* Track */}
      <div className="relative h-3 rounded-full bg-void-800 border border-white/10 overflow-hidden">
        {/* Fill */}
        <div
          className="confidence-bar-fill h-full rounded-full transition-all duration-700 ease-out"
          style={{
            width: `${pct}%`,
            background: isTumor
              ? 'linear-gradient(90deg, #7c3aed, #ef4444)'
              : 'linear-gradient(90deg, #7c3aed, #10b981)',
          }}
        />

        {/* Shimmer effect */}
        <div
          className="absolute inset-0 opacity-25 pointer-events-none"
          style={{
            background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)',
            animation: 'scan 2.5s ease-in-out infinite',
          }}
        />
      </div>

      {/* Scale labels */}
      <div className="flex justify-between text-[11px] text-slate-500 font-mono">
        <span>0% (Uncertain)</span>
        <span>50% (Threshold)</span>
        <span>100% (Certain)</span>
      </div>
    </div>
  );
}
