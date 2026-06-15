import React from 'react';
import { useAnalyzerStore } from '../store/analyzerStore';
import { Sunburst } from '../visualization/Sunburst';
import { SizeDisplay } from '../components/SizeDisplay';

export const SunburstPage: React.FC = () => {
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
          <h2 className="text-lg font-semibold text-slate-100">旭日图</h2>
          <p className="text-sm text-slate-400">环形层级占比，从中心向外逐层展开</p>
        </div>
        <div className="inline-flex items-center bg-slate-900 border border-slate-800 rounded-md overflow-hidden text-xs">
          {(['size', 'gzipSize', 'brotliSize'] as const).map((v) => (
            <button
              key={v}
              onClick={() => setSizeType(v)}
              className={`px-2.5 py-1.5 transition ${
                sizeType === v ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {v === 'size' ? '原始' : v === 'gzipSize' ? 'Gzip' : 'Brotli'}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 flex gap-4 min-h-0">
        <div className="flex-1 min-w-0 flex items-center justify-center">
          <Sunburst graph={graph} sizeType={sizeType} onSelectModule={setSelected} />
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
            </div>
          ) : (
            <div className="text-xs text-slate-500">点击环形扇区查看详情</div>
          )}
        </div>
      </div>
    </div>
  );
};
