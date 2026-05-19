import React from 'react';

const ENERGY_CONFIG = {
  high_effort: { label: 'High Effort', color: 'bg-energy-high/20 text-red-400 border-red-500/30', dot: 'bg-energy-high' },
  quick_win:   { label: 'Quick Win',  color: 'bg-energy-quick/20 text-green-400 border-green-500/30', dot: 'bg-energy-quick' },
  deep_focus:  { label: 'Deep Focus', color: 'bg-energy-deep/20 text-blue-400 border-blue-500/30', dot: 'bg-energy-deep' },
  low_effort:  { label: 'Low Effort', color: 'bg-energy-low/20 text-slate-400 border-slate-500/30', dot: 'bg-energy-low' },
};

export default function EnergyTagBadge({ tag, size = 'sm' }) {
  if (!tag) return null;
  const config = ENERGY_CONFIG[tag];
  if (!config) return null;

  return (
    <span className={`badge border ${config.color} ${size === 'lg' ? 'text-sm px-3 py-1' : ''}`}>
      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 inline-block ${config.dot}`} />
      {config.label}
    </span>
  );
}
