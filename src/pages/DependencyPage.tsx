import React from 'react';
import { useAnalyzerStore } from '../store/analyzerStore';
import { DependencyGraph } from '../visualization/DependencyGraph';
import { SizeDisplay } from '../components/SizeDisplay';

export const DependencyPage: React.FC = () => {
  const graph = useAnalyzerStore((s) => s.graph!);
  const sizeType = useAnalyzerStore((s) => s.sizeType);
  const setSizeType = useAnalyzerStore((s) => s.setSizeType);
  const selectedId = useAnalyzerStore((s) => s.selectedModuleId);
  const setSelected = useAnalyzerStore((s) => s.setSelectedModule);
  const mod = selectedId ? graph.modules[selectedId] : null;

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div>
          <h2 className="text-lg font-semibold text-slate-100">依赖关系图</h2>
          <p className="text-sm text-slate-400">节点大小映射体积，连线表示依赖关系</p>
        </div>
        <SegSwitch
          value={sizeType}
          options={[
            { v: 'size', label: '原始' },
            { v: 'gzipSize', label: 'Gzip' },
            { v: 'brotliSize', label: 'Brotli' },
          ]}
          onChange={(v) => setSizeType(v as any)}
        />
      </div>
      <div className="flex-1 flex gap-4 min-h-0">
        <div className="flex-1 min-w-0 overflow-auto">
          <DependencyGraph graph={graph} sizeType={sizeType} onSelectModule={setSelected} />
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
              {mod.dependencies.length > 0 && (
                <div>
                  <div className="text-slate-500 mb-1">直接依赖 ({Math.min(mod.dependencies.length, 10)})</div>
                  <div className="space-y-1 max-h-32 overflow-auto">
                    {mod.dependencies.slice(0, 10).map((depId) => {
                      const dep = graph.modules[depId];
                      return (
                        <div
                          key={depId}
                          onClick={() => setSelected(depId)}
                          className="font-mono text-[10px] text-slate-400 hover:text-cyan-300 cursor-pointer truncate"
                          title={dep?.path}
                        >
                          → {dep?.path.split('/').pop() || depId}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              {mod.importedBy.length > 0 && (
                <div>
                  <div className="text-slate-500 mb-1">被引用 ({Math.min(mod.importedBy.length, 10)})</div>
                  <div className="space-y-1 max-h-32 overflow-auto">
                    {mod.importedBy.slice(0, 10).map((impId) => {
                      const imp = graph.modules[impId];
                      return (
                        <div
                          key={impId}
                          onClick={() => setSelected(impId)}
                          className="font-mono text-[10px] text-slate-400 hover:text-cyan-300 cursor-pointer truncate"
                          title={imp?.path}
                        >
                          ← {imp?.path.split('/').pop() || impId}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-xs text-slate-500">点击图中的节点查看详情</div>
          )}
        </div>
      </div>
    </div>
  );
};

function SegSwitch({
  value,
  options,
  onChange,
}: {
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
