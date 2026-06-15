import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon?: LucideIcon;
  accent?: 'cyan' | 'emerald' | 'amber' | 'rose' | 'violet';
  onClick?: () => void;
}

const accentMap: Record<string, string> = {
  cyan: 'text-cyan-400 border-cyan-500/30 hover:border-cyan-400/60',
  emerald: 'text-emerald-400 border-emerald-500/30 hover:border-emerald-400/60',
  amber: 'text-amber-400 border-amber-500/30 hover:border-amber-400/60',
  rose: 'text-rose-400 border-rose-500/30 hover:border-rose-400/60',
  violet: 'text-violet-400 border-violet-500/30 hover:border-violet-400/60',
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'cyan',
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={`bg-slate-900/60 backdrop-blur border rounded-lg p-4 transition-all duration-200 ${accentMap[accent]} ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="text-xs uppercase tracking-wider text-slate-400 mb-1">{title}</div>
          <div className="text-2xl font-bold font-mono break-all">{value}</div>
          {subtitle && <div className="text-xs text-slate-500 mt-1">{subtitle}</div>}
        </div>
        {Icon && <Icon className={`w-5 h-5 ml-2 flex-shrink-0 ${accentMap[accent].split(' ')[0]}`} />}
      </div>
    </div>
  );
};
