import React from 'react';
import StatusBadge from './StatusBadge';

const OrganCard = ({ organ, onClick, isSelected, modelAvailable = null }) => {
  const { name, modality, icon, color, description, architecture } = organ;

  return (
    <div
      onClick={() => onClick && onClick(organ)}
      className={`glass-card p-6 relative overflow-hidden transition-all duration-300 cursor-pointer
        hover:-translate-y-1 hover:shadow-lg
        ${isSelected ? 'ring-2 ring-offset-2 ring-offset-bg-base' : 'hover:border-quantum-500/50'}
      `}
      style={{
        '--tw-ring-color': color,
        boxShadow: isSelected ? `0 0 25px ${color}50` : undefined,
      }}
    >
      {/* Decorative gradient blob */}
      <div
        className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{ backgroundColor: color }}
      />

      <div className="flex justify-between items-start mb-4">
        <div
          className="text-4xl p-3 rounded-xl bg-white/5 border border-white/10"
          style={{ boxShadow: `inset 0 0 10px ${color}25` }}
        >
          {icon}
        </div>
        <StatusBadge
          status={modelAvailable === false ? 'missing' : modelAvailable === true ? 'ready' : 'active'}
        />
      </div>

      <h3 className="text-xl font-bold text-white mb-1 group-hover:text-quantum-300 transition-colors">
        {name}
      </h3>
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xs font-semibold px-2 py-0.5 rounded" style={{ backgroundColor: `${color}20`, color }}>
          {modality}
        </span>
        {architecture && (
          <span className="text-[11px] text-slate-500 truncate max-w-[140px]">
            {architecture.includes('Hybrid') ? 'Quantum Hybrid' : 'Deep CNN'}
          </span>
        )}
      </div>

      <p className="text-sm text-slate-400 line-clamp-2 leading-relaxed">
        {description}
      </p>

      <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
        <span className="text-slate-500">{organ.classes?.length || 2} Target Classes</span>
        <span className="text-quantum-400 font-medium group-hover:translate-x-1 transition-transform">
          Analyze →
        </span>
      </div>

      {isSelected && (
        <div className="absolute inset-x-0 bottom-0 h-1" style={{ backgroundColor: color }} />
      )}
    </div>
  );
};

export default OrganCard;
