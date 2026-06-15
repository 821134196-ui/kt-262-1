import React from 'react';
import { AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import type { Severity } from '../types';

interface AlertProps {
  severity?: Severity;
  title?: string;
  message: string;
  onClose?: () => void;
  className?: string;
}

const config: Record<Severity, { icon: React.ElementType; border: string; bg: string; text: string; iconColor: string }> = {
  error: {
    icon: AlertCircle,
    border: 'border-rose-500/40',
    bg: 'bg-rose-500/10',
    text: 'text-rose-200',
    iconColor: 'text-rose-400',
  },
  warning: {
    icon: AlertTriangle,
    border: 'border-amber-500/40',
    bg: 'bg-amber-500/10',
    text: 'text-amber-200',
    iconColor: 'text-amber-400',
  },
  info: {
    icon: Info,
    border: 'border-cyan-500/40',
    bg: 'bg-cyan-500/10',
    text: 'text-cyan-200',
    iconColor: 'text-cyan-400',
  },
};

export const Alert: React.FC<AlertProps> = ({
  severity = 'info',
  title,
  message,
  onClose,
  className = '',
}) => {
  const cfg = config[severity];
  const Icon = cfg.icon;
  return (
    <div className={`${cfg.border} ${cfg.bg} ${cfg.text} border rounded-lg p-3 flex items-start gap-2 ${className}`}>
      <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${cfg.iconColor}`} />
      <div className="flex-1 min-w-0">
        {title && <div className="font-semibold mb-0.5">{title}</div>}
        <div className="text-sm opacity-90">{message}</div>
      </div>
      {onClose && (
        <button onClick={onClose} className="text-slate-400 hover:text-slate-200 flex-shrink-0">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
