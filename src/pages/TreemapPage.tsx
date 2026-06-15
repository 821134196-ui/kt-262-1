import React from 'react';
import { useAnalyzerStore } from '../store/analyzerStore';
import { Treemap } from '../visualization/Treemap';
import { SizeDisplay } from '../components/SizeDisplay';

export const TreemapPage: React.FC = () => {
  const graph = useAnalyzerStore((s) => s.graph!);
  const sizeType = useAnalyzerStore((s) => s.sizeType);
  const view = useAnalyzerStore((s) => s.treemapView);
  const setSizeType = useAnalyzerStore((s) => s.setSizeType);
  const setView = useAnalyzerStore((s) => s.setTreemapView);
  const selectedId = useAnalyzerStore((s) => s.selectedModuleId);
  const setSelected = useAnalyzerStore((s) => s.setSelectedModule);
  const mod = selectedId ? graph.modules[selectedId] : null;

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div>
          <h2 className="text-lg font-semibold text-slate-100">Treemap 体积分布</h2>
          <p className="text-sm text-slate-400">矩形面积映射模块体积，点击查看详情</p>
        </div>
        <div className="flex gap-2">
          <SegSwitch
            label="体积"
            value={sizeType}
            options={[
              { v: 'size', label: '原始' },
              { v: 'gzipSize', label: 'Gzip' },
              { v: 'brotliSize', label: 'Brotli' },
            ]}
            onChange={(v) => setSizeType(v as any)}
          />
          <SegSwitch
            label="视图"
            value={view}
            options={[
              { v: 'chunk', label: 'Chunk' },
              { v: 'dir', label: '目录' },
            ]}
            onChange={(v) => setView(v as any)}
          />
        </div>
      </div>
      <div className="flex-1 flex gap-4 min-h-0">
        <div className="flex-1 min-w-0">
          <Treemap graph={graph} sizeType={sizeType} view={view} onSelectModule={setSelected} />
        </div>
        <div className="w-72 flex-shrink-0 bg-slate-900/50 border border-slate-800 rounded-lg p-4 overflow-auto">
          <h3 className="text-sm font-semibold text-slate-200 mb-3">模块详情</h3>
          {mod ? (
            <div className="space-y-3 text-xs">
              <div>
                <div className="text-slate-500 mb-1">路径</div>
                <div className="font-mono text-cyan-300 break-all">{mod.path}</div>
              </div>
              {mod.packageName && (
                <div>
                  <div className="text-slate-500 mb-1">npm 包</div>
                  <div className="text-slate-200">
                    {mod.packageName}
                    {mod.packageVersion && <span className="text-slate-500"> @ {mod.packageVersion}</span>}
                  </div>
                </div>
              )}
              <div>
                <div className="text-slate-500 mb-1">体积</div>
                <SizeDisplay bytes={mod.size} showGzip gzipBytes={mod.gzipSize} showBrotli brotliBytes={mod.brotliSize} />
              </div>
              <div>
                <div className="text-slate-500 mb-1">所属 Chunk</div>
                <div className="flex flex-wrap gap-1">
                  {mod.chunks.map((c) => (
                    <span key={c} className="px-2 py-0.5 bg-slate-800 rounded text-slate-300 text-[10px]">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-slate-500 mb-1">依赖关系</div>
                <div className="text-slate-300">依赖: {mod.dependencies.length} 个模块</div>
                <div className="text-slate-300">被引用: {mod.importedBy.length} 个模块</div>
                {mod.isEntry && <div className="text-emerald-400 mt-1">入口模块</div>}
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-500">点击左侧图表中的模块查看详情</div>
          )}
        </div>
      </div>
    </div>
  );
};

function SegSwitch({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Array<{ v: string; label: string }>;
  onChange: (v: string) => void;
}) {
  return (
    <div className="inline-flex items-center bg-slate-900 border border-slate-800 rounded-md overflow-hidden text-xs">
      {options.map((opt) => (
        <button
          key={opt.v}
          onClick={() => onChange(opt.v)}
          className={`px-2.5 py-1.5 transition ${
            value === opt.v ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
