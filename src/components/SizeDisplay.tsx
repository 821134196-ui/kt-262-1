import React from 'react';
import { formatBytes } from '../utils/formatBytes';

interface SizeDisplayProps {
  bytes: number;
  showGzip?: boolean;
  gzipBytes?: number;
  showBrotli?: boolean;
  brotliBytes?: number;
  className?: string;
}

export const SizeDisplay: React.FC<SizeDisplayProps> = ({
  bytes,
  showGzip,
  gzipBytes,
  showBrotli,
  brotliBytes,
  className = '',
}) => {
  return (
    <span className={`font-mono text-sm ${className}`}>
      <span className="text-cyan-300">{formatBytes(bytes)}</span>
      {showGzip && gzipBytes !== undefined && (
        <span className="text-slate-400 ml-2">
          (gz: <span className="text-emerald-400">{formatBytes(gzipBytes)}</span>)
        </span>
      )}
      {showBrotli && brotliBytes !== undefined && (
        <span className="text-slate-400 ml-2">
          (br: <span className="text-amber-400">{formatBytes(brotliBytes)}</span>)
        </span>
      )}
    </span>
  );
};
