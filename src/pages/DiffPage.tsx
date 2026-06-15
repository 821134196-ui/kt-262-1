import React, { useMemo, useState } from 'react';
import { useAnalyzerStore } from '../store/analyzerStore';
import { FileUpload } from '../components/FileUpload';
import { Alert } from '../components/Alert';
import { StatCard } from '../components/StatCard';
import { SizeDisplay } from '../components/SizeDisplay';
import { formatDelta, formatPercent } from '../utils/formatBytes';
import { checkRegression } from '../diff/regression';
import { ArrowUpRight, ArrowDownRight, Minus, Plus, GitCompare, Upload, Database, TrendingUp, TrendingDown } from 'lucide-react';
import type { DiffChangeType, DiffItem } from '../types';

const typeMap: Record<DiffChangeType, { label: string; cls: string; Icon: any }> = {
  added: { label: '新增', cls: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30', Icon: Plus },
  removed: { label: '删除', cls: 'bg-rose-500/10 text-rose-400 border-rose-500/30', Icon: Minus },
  increased: { label: '变大', cls: 'bg-amber-500/10 text-amber-400 border-amber-500/30', Icon: TrendingUp },
  decreased: { label: '变小', cls: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30', Icon: TrendingDown },
  unchanged: { label: '不变', cls: 'bg-slate-500/10 text-slate-400 border-slate-500/30', Icon: Minus },
};

export const DiffPage: React.FC = () => {
  const graph = useAnalyzerStore((s) => s.graph);
  const baseGraph = useAnalyzerStore((s) => s.baseGraph);
  const loadSample = useAnalyzerStore((s) => s.loadSample);
  const diff = useAnalyzerStore((s) => s.diff);
  const sizeType = useAnalyzerStore((s) => s.sizeType);
  const setSizeType = useAnalyzerStore((s) => s.setSizeType);
  const [filter, setFilter] = useState<'all' | DiffChangeType>('all');

  const regressions = useMemo(() => {
    if (!diff) return [];
    return checkRegression(diff, { absoluteThreshold: 10 * 1024, relativeThreshold: 0.1 });
  }, [diff]);

  const filteredItems = useMemo(() => {
    if (!diff) return [];
    if (filter === 'all') return diff.items;
    return diff.items.filter((i) => i.changeType === filter);
  }, [diff, filter]);

  const typeCount = useMemo(() => {
    if (!diff) return { added: 0, removed: 0, increased: 0, decreased: 0, unchanged: 0 };
    return {
      added: diff.addedCount,
      removed: diff.removedCount,
      increased: diff.increasedCount,
      decreased: diff.decreasedCount,
      unchanged: diff.unchangedCount,
    };
  }, [diff]);

  if (!graph && !baseGraph) {
    return (
      <div className="p-6 h-full flex flex-col items-center justify-center gap-6">
        <div className="text-center">
          <GitCompare className="w-12 h-12 text-cyan-400 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-slate-100 mb-1">构建 Diff 对比</h2>
          <p className="text-sm text-slate-400 max-w-md">上传两次构建的 stats 文件，对比模块体积变化</p>
        </div>
        <div className="grid grid-cols-2 gap-4 w-full max-w-3xl">
          <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-5">
            <div className="flex items-center gap-2 mb-3">
              <Database className="w-4 h-4 text-slate-400" />
              <span className="text-sm font-medium text-slate-300">基线构建 (Base)</span>
            </div>
            <FileUpload isBase label="" />
          </div>
          <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-5">
            <div className="flex items-center gap-2 mb-3">
              <Upload className="w-4 h-4 text-cyan-400" />
              <span className="text-sm font-medium text-slate-300">当前构建 (Compare)</span>
            </div>
            <FileUpload label="" />
          </div>
        </div>
        <div className="text-xs text-slate-500">
          提示：也可以先在上传页加载当前构建数据，再加载基线数据进行对比
        </div>
      </div>
    );
  }

  if (!graph || !baseGraph) {
    return (
      <div className="p-6 h-full flex flex-col items-center justify-center gap-4">
        <Alert
          severity="warning"
          title="缺少对比数据"
          message={`请上传${!baseGraph ? '基线' : '当前'}构建的 stats 文件`}
          className="max-w-md"
        />
        {!baseGraph ? (
          <div className="w-full max-w-md">
            <FileUpload isBase label="基线构建" />
          </div>
        ) : (
          <div className="w-full max-w-md">
            <FileUpload label="当前构建" />
          </div>
        )}
      </div>
    );
  }

  const getSizeVal = (d: DiffItem) => {
    if (sizeType === 'gzipSize') return d.gzipDelta;
    return d.sizeDelta;
  };

  const getOldSize = (d: DiffItem) => {
    if (sizeType === 'gzipSize') return d.baseGzipSize;
    return d.baseSize;
  };

  const getNewSize = (d: DiffItem) => {
    if (sizeType === 'gzipSize') return d.compareGzipSize;
    return d.compareSize;
  };

  const filterOptions: Array<{ v: 'all' | DiffChangeType; label: string; count: number }> = [
    { v: 'all', label: '全部', count: diff?.items.length || 0 },
    { v: 'added', label: '新增', count: typeCount.added },
    { v: 'removed', label: '删除', count: typeCount.removed },
    { v: 'increased', label: '变大', count: typeCount.increased },
    { v: 'decreased', label: '变小', count: typeCount.decreased },
  ];

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div>
          <h2 className="text-lg font-semibold text-slate-100">构建 Diff 对比</h2>
          <p className="text-sm text-slate-400">对比两次构建的模块体积变化</p>
        </div>
        <div className="inline-flex items-center bg-slate-900 border border-slate-800 rounded-md overflow-hidden text-xs">
          {[
            { v: 'size', label: '原始' },
            { v: 'gzipSize', label: 'Gzip' },
          ].map((opt) => (
            <button
              key={opt.v}
              onClick={() => setSizeType(opt.v as any)}
              className={`px-2.5 py-1.5 transition ${sizeType === opt.v ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400 hover:text-slate-200'}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {regressions.filter((r) => r.isRegression).length > 0 && (
        <div className="mb-4 flex-shrink-0">
          <Alert
            severity="error"
            title={`检测到 ${regressions.filter((r) => r.isRegression).length} 个体积回归告警`}
            message={regressions.filter((r) => r.isRegression).slice(0, 2).map((r) => r.message).join('  ·  ')}
          />
        </div>
      )}

      <div className="grid grid-cols-4 gap-3 mb-4 flex-shrink-0">
        <StatCard title="总体积变化" value={formatDelta(diff?.totalSizeDelta || 0)} accent="cyan" />
        <StatCard title="新增模块" value={String(typeCount.added)} accent="emerald" />
        <StatCard title="删除模块" value={String(typeCount.removed)} accent="rose" />
        <StatCard title="变大模块" value={String(typeCount.increased)} accent="amber" />
      </div>

      <div className="mb-3 flex items-center gap-2 flex-shrink-0 flex-wrap">
        {filterOptions.map((f) => (
          <button
            key={f.v}
            onClick={() => setFilter(f.v)}
            className={`px-3 py-1 text-xs rounded-md border transition ${
              filter === f.v
                ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            {f.label} ({f.count})
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-auto bg-slate-900/50 border border-slate-800 rounded-lg">
        <table className="w-full text-xs">
          <thead className="bg-slate-900/80 border-b border-slate-800 sticky top-0 z-10">
            <tr>
              <th className="text-left px-4 py-2.5 text-slate-400 font-medium">模块路径</th>
              <th className="text-left px-4 py-2.5 text-slate-400 font-medium w-20">类型</th>
              <th className="text-right px-4 py-2.5 text-slate-400 font-medium w-28">基线</th>
              <th className="text-right px-4 py-2.5 text-slate-400 font-medium w-28">当前</th>
              <th className="text-right px-4 py-2.5 text-slate-400 font-medium w-28">变化</th>
              <th className="text-right px-4 py-2.5 text-slate-400 font-medium w-20">幅度</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {filteredItems.map((item) => {
              const delta = getSizeVal(item);
              const oldSize = getOldSize(item);
              const tInfo = typeMap[item.changeType];
              const TIcon = tInfo.Icon;
              return (
                <tr key={item.moduleId} className="hover:bg-slate-800/30 transition">
                  <td className="px-4 py-2.5">
                    <span className="font-mono text-slate-200 break-all">{item.path}</span>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] border ${tInfo.cls}`}>
                      <TIcon className="w-3 h-3" />
                      {tInfo.label}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-400">
                    {item.changeType === 'added' ? '—' : <SizeDisplay bytes={oldSize} />}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-400">
                    {item.changeType === 'removed' ? '—' : <SizeDisplay bytes={getNewSize(item)} />}
                  </td>
                  <td className={`px-4 py-2.5 text-right font-mono font-medium ${delta > 0 ? 'text-rose-400' : delta < 0 ? 'text-emerald-400' : 'text-slate-400'}`}>
                    <span className="inline-flex items-center gap-0.5">
                      {delta > 0 ? <ArrowUpRight className="w-3 h-3" /> : delta < 0 ? <ArrowDownRight className="w-3 h-3" /> : null}
                      {formatDelta(delta)}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono">
                    {(item.changeType === 'increased' || item.changeType === 'decreased') && oldSize > 0 ? (
                      <span className={delta > 0 ? 'text-rose-400' : 'text-emerald-400'}>
                        {formatPercent(Math.abs(delta) / oldSize)}
                      </span>
                    ) : (
                      <span className="text-slate-600">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {filteredItems.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                  暂无符合条件的变化项
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
