import React from 'react';
import { useAnalyzerStore } from '../store/analyzerStore';
import { StatCard } from '../components/StatCard';
import { classifyGraph } from '../aggregation/classify';
import { SizeDisplay } from '../components/SizeDisplay';
import { formatBytes, formatPercent } from '../utils/formatBytes';
import { HardDrive, Archive, Leaf, Package, AlertTriangle, Box, Zap, Layers } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const OverviewPage: React.FC = () => {
  const graph = useAnalyzerStore((s) => s.graph!);
  const diagnostics = useAnalyzerStore((s) => s.diagnostics);
  const navigate = useNavigate();
  const cls = classifyGraph(graph);
  const errors = diagnostics.filter((d) => d.severity === 'error').length;
  const warnings = diagnostics.filter((d) => d.severity === 'warning').length;

  const total = graph.bundleInfo.totalSize || 1;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-100">总览</h2>
        <p className="text-sm text-slate-400">构建产物核心指标概览</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        <StatCard title="原始体积" value={formatBytes(graph.bundleInfo.totalSize)} icon={HardDrive} accent="cyan" />
        <StatCard title="Gzip 估算" value={formatBytes(graph.bundleInfo.totalGzipSize)} icon={Archive} accent="emerald" />
        <StatCard title="Brotli 估算" value={formatBytes(graph.bundleInfo.totalBrotliSize)} icon={Leaf} accent="amber" />
        <StatCard title="模块数量" value={String(graph.bundleInfo.moduleCount)} icon={Package} accent="violet" />
        <StatCard title="Chunk 数量" value={String(graph.bundleInfo.chunkCount)} icon={Box} accent="violet" />
        <StatCard
          title="诊断告警"
          value={`${errors + warnings}`}
          subtitle={`${errors} 错误 · ${warnings} 警告`}
          icon={AlertTriangle}
          accent={errors > 0 ? 'rose' : warnings > 0 ? 'amber' : 'emerald'}
          onClick={() => navigate('/diagnostics')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-5">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-4 h-4 text-cyan-400" />
            <h3 className="font-semibold text-slate-200">首屏 vs 异步 Chunk</h3>
          </div>
          <div className="space-y-4">
            <RingChart
              total={cls.initialSize + cls.asyncSize}
              segments={[
                { label: '首屏 Chunk', value: cls.initialSize, color: '#22d3ee' },
                { label: '异步 Chunk', value: cls.asyncSize, color: '#a78bfa' },
              ]}
            />
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 bg-slate-950/50 rounded border border-slate-800">
                <div className="text-[11px] text-slate-500 mb-1">首屏</div>
                <SizeDisplay bytes={cls.initialSize} showGzip gzipBytes={cls.initialGzipSize} />
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {formatPercent(cls.initialSize / total)} · {cls.initialChunks.length} chunks
                </div>
              </div>
              <div className="p-3 bg-slate-950/50 rounded border border-slate-800">
                <div className="text-[11px] text-slate-500 mb-1">异步</div>
                <SizeDisplay bytes={cls.asyncSize} showGzip gzipBytes={cls.asyncGzipSize} />
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {formatPercent(cls.asyncSize / total)} · {cls.asyncChunks.length} chunks
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-5">
          <div className="flex items-center gap-2 mb-4">
            <Layers className="w-4 h-4 text-cyan-400" />
            <h3 className="font-semibold text-slate-200">node_modules vs 业务代码</h3>
          </div>
          <div className="space-y-4">
            <RingChart
              total={cls.nodeModulesSize + cls.businessCodeSize}
              segments={[
                { label: 'node_modules', value: cls.nodeModulesSize, color: '#f472b6' },
                { label: '业务代码', value: cls.businessCodeSize, color: '#34d399' },
              ]}
            />
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 bg-slate-950/50 rounded border border-slate-800">
                <div className="text-[11px] text-slate-500 mb-1">node_modules</div>
                <SizeDisplay bytes={cls.nodeModulesSize} showGzip gzipBytes={cls.nodeModulesGzipSize} />
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {formatPercent(cls.nodeModulesSize / total)} · {cls.nodeModuleCount} modules
                </div>
              </div>
              <div className="p-3 bg-slate-950/50 rounded border border-slate-800">
                <div className="text-[11px] text-slate-500 mb-1">业务代码</div>
                <SizeDisplay bytes={cls.businessCodeSize} showGzip gzipBytes={cls.businessCodeGzipSize} />
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {formatPercent(cls.businessCodeSize / total)} · {cls.businessModuleCount} modules
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-5">
        <h3 className="font-semibold text-slate-200 mb-3">Top 诊断告警</h3>
        {diagnostics.length === 0 ? (
          <div className="text-sm text-emerald-400 py-4 text-center">✅ 未发现诊断告警，构建状态良好</div>
        ) : (
          <div className="space-y-2">
            {diagnostics.slice(0, 5).map((d) => (
              <div
                key={d.id}
                className={`flex items-start gap-3 p-3 rounded border ${
                  d.severity === 'error'
                    ? 'border-rose-500/30 bg-rose-500/5'
                    : d.severity === 'warning'
                      ? 'border-amber-500/30 bg-amber-500/5'
                      : 'border-cyan-500/30 bg-cyan-500/5'
                }`}
              >
                <AlertTriangle
                  className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                    d.severity === 'error' ? 'text-rose-400' : d.severity === 'warning' ? 'text-amber-400' : 'text-cyan-400'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-slate-200">{d.ruleName}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{d.message}</div>
                  <div className="text-xs text-emerald-400 mt-1">💡 {d.suggestion}</div>
                </div>
                <div className="text-xs font-mono text-slate-500 flex-shrink-0">{formatBytes(d.affectedSize)}</div>
              </div>
            ))}
            {diagnostics.length > 5 && (
              <button
                onClick={() => navigate('/diagnostics')}
                className="text-xs text-cyan-400 hover:text-cyan-300 mt-1"
              >
                查看全部 {diagnostics.length} 条告警 →
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

function RingChart({
  total,
  segments,
}: {
  total: number;
  segments: Array<{ label: string; value: number; color: string }>;
}) {
  const size = 140;
  const stroke = 22;
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  let offset = 0;
  return (
    <div className="flex items-center gap-6">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#1e293b" strokeWidth={stroke} />
        {segments.map((seg, i) => {
          const frac = total > 0 ? seg.value / total : 0;
          const dash = frac * circ;
          const el = (
            <circle
              key={i}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={stroke}
              strokeDasharray={`${dash} ${circ}`}
              strokeDashoffset={-offset}
            />
          );
          offset += dash;
          return el;
        })}
      </svg>
      <div className="flex-1 space-y-1.5">
        {segments.map((seg) => (
          <div key={seg.label} className="flex items-center gap-2 text-sm">
            <span className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: seg.color }} />
            <span className="text-slate-300 flex-1">{seg.label}</span>
            <span className="font-mono text-slate-400 text-xs">
              {formatPercent(total > 0 ? seg.value / total : 0)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
