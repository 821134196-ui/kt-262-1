import React, { useMemo, useState } from 'react';
import { useAnalyzerStore } from '../store/analyzerStore';
import { AlertTriangle, TrendingDown, Package, Zap, ArrowRight, AlertCircle, Info } from 'lucide-react';
import { Alert } from '../components/Alert';
import { SizeDisplay } from '../components/SizeDisplay';
import type { DiagnosticItem } from '../types';

const severityIcon = {
  error: AlertTriangle,
  warning: AlertCircle,
  info: Info,
};

const severityColor = {
  error: 'text-rose-400 border-rose-500/30 bg-rose-500/10',
  warning: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
  info: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10',
};

const ruleIcon: Record<string, any> = {
  duplicateDeps: Package,
  largeDeps: TrendingDown,
  noTreeShaking: Zap,
  barrelImport: ArrowRight,
};

const ruleLabel: Record<string, string> = {
  duplicateDeps: '重复依赖',
  largeDeps: '超大依赖',
  noTreeShaking: '未 Tree-shaking',
  barrelImport: '全量引入',
};

export const DiagnosticsPage: React.FC = () => {
  const diagnostics = useAnalyzerStore((s) => s.diagnostics);
  const graph = useAnalyzerStore((s) => s.graph!);
  const [filter, setFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return diagnostics;
    return diagnostics.filter((d) => d.ruleId === filter);
  }, [diagnostics, filter]);

  const grouped = useMemo(() => {
    const g: Record<string, DiagnosticItem[]> = {};
    filtered.forEach((d) => {
      if (!g[d.ruleId]) g[d.ruleId] = [];
      g[d.ruleId].push(d);
    });
    return g;
  }, [filtered]);

  const stats = useMemo(() => {
    return {
      total: diagnostics.length,
      error: diagnostics.filter((d) => d.severity === 'error').length,
      warning: diagnostics.filter((d) => d.severity === 'warning').length,
      info: diagnostics.filter((d) => d.severity === 'info').length,
    };
  }, [diagnostics]);

  if (diagnostics.length === 0) {
    return (
      <div className="p-6 h-full flex items-center justify-center">
        <Alert
          severity="info"
          title="无诊断告警"
          message="当前构建产物未检测到明显的体积问题"
          className="max-w-md"
        />
      </div>
    );
  }

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div>
          <h2 className="text-lg font-semibold text-slate-100">诊断中心</h2>
          <p className="text-sm text-slate-400">基于规则引擎检测体积优化点</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1 text-slate-400">
              <span className="w-2 h-2 rounded-full bg-rose-500"></span>
              严重 {stats.error}
            </span>
            <span className="flex items-center gap-1 text-slate-400">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              警告 {stats.warning}
            </span>
            <span className="flex items-center gap-1 text-slate-400">
              <span className="w-2 h-2 rounded-full bg-cyan-500"></span>
              提示 {stats.info}
            </span>
          </div>
          <div className="inline-flex items-center bg-slate-900 border border-slate-800 rounded-md overflow-hidden text-xs">
            <button
              onClick={() => setFilter('all')}
              className={`px-2.5 py-1.5 transition ${filter === 'all' ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400 hover:text-slate-200'}`}
            >
              全部 ({diagnostics.length})
            </button>
            {Object.keys(ruleLabel).map((rid) => {
              const count = diagnostics.filter((d) => d.ruleId === rid).length;
              if (count === 0) return null;
              return (
                <button
                  key={rid}
                  onClick={() => setFilter(rid)}
                  className={`px-2.5 py-1.5 transition ${filter === rid ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  {ruleLabel[rid]} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto space-y-4">
        {Object.entries(grouped).map(([ruleId, items]) => {
          const Icon = ruleIcon[ruleId] || AlertCircle;
          return (
            <div key={ruleId} className="bg-slate-900/50 border border-slate-800 rounded-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-800 flex items-center gap-2 bg-slate-900/80">
                <Icon className="w-4 h-4 text-cyan-400" />
                <span className="text-sm font-semibold text-slate-200">{ruleLabel[ruleId] || ruleId}</span>
                <span className="text-xs text-slate-500">· {items.length} 项</span>
              </div>
              <div className="divide-y divide-slate-800">
                {items.map((item, idx) => {
                  const SevIcon = severityIcon[item.severity];
                  const firstModId = item.moduleIds?.[0];
                  const mod = firstModId ? graph.modules[firstModId] : null;
                  return (
                    <div key={idx} className="px-4 py-3 flex gap-3 hover:bg-slate-800/30 transition">
                      <div className={`flex-shrink-0 w-8 h-8 rounded-md border flex items-center justify-center ${severityColor[item.severity]}`}>
                        <SevIcon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-slate-200 font-medium">{item.ruleName}</div>
                        <div className="text-xs text-slate-400 mt-1">{item.message}</div>
                        {item.moduleIds && item.moduleIds.length > 0 && (
                          <div className="mt-1 flex flex-wrap gap-1">
                            {item.moduleIds.slice(0, 5).map((mid) => (
                              <span key={mid} className="px-1.5 py-0.5 bg-slate-800 rounded text-[10px] font-mono text-slate-400 truncate max-w-xs">
                                {graph.modules[mid]?.path.split('/').pop() || mid}
                              </span>
                            ))}
                            {item.moduleIds.length > 5 && (
                              <span className="px-1.5 py-0.5 text-[10px] text-slate-500">+{item.moduleIds.length - 5} 更多</span>
                            )}
                          </div>
                        )}
                        {mod && (
                          <div className="mt-2 flex items-center gap-4 text-xs">
                            <span className="font-mono text-slate-500 truncate max-w-md" title={mod.path}>
                              {mod.path}
                            </span>
                            <SizeDisplay bytes={mod.size} showGzip gzipBytes={mod.gzipSize} />
                          </div>
                        )}
                        {item.data && (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {Object.entries(item.data).map(([k, v]) => (
                              <span key={k} className="px-2 py-0.5 bg-slate-800 rounded text-[10px] text-slate-400">
                                {k}: <span className="text-slate-200">{String(v)}</span>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
