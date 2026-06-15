import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { useAnalyzerStore } from '../store/analyzerStore';
import { Alert } from './Alert';
import { RotateCcw } from 'lucide-react';

export const Layout: React.FC = () => {
  const graph = useAnalyzerStore((s) => s.graph);
  const clearGraph = useAnalyzerStore((s) => s.clearGraph);
  const navigate = useNavigate();

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-12 border-b border-slate-800 bg-slate-950/50 backdrop-blur flex items-center justify-between px-5 flex-shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500 font-mono tracking-wide">BUNDLE ANALYZER v1.0</span>
            {graph && (
              <>
                <span className="text-slate-700">|</span>
                <span className="text-xs text-slate-400 font-mono">
                  {graph.bundleInfo.bundler.toUpperCase()}
                </span>
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            {graph && (
              <button
                onClick={() => {
                  clearGraph();
                  navigate('/');
                }}
                className="flex items-center gap-1 px-2.5 py-1 text-xs rounded-md bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition"
              >
                <RotateCcw className="w-3 h-3" />
                重置
              </button>
            )}
          </div>
        </header>
        <div className="flex-1 overflow-auto">
          {!graph && window.location.pathname !== '/' && window.location.pathname !== '/diff' ? (
            <div className="h-full flex items-center justify-center p-8">
              <Alert
                severity="warning"
                title="暂无数据"
                message="请先上传 stats 文件或加载示例数据"
                className="max-w-md"
              />
            </div>
          ) : (
            <Outlet />
          )}
        </div>
      </main>
    </div>
  );
};
