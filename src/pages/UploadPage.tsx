import React from 'react';
import { FileUpload } from '../components/FileUpload';
import { useAnalyzerStore } from '../store/analyzerStore';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Terminal, Package2, Layers, Activity } from 'lucide-react';

export const UploadPage: React.FC = () => {
  const graph = useAnalyzerStore((s) => s.graph);
  const navigate = useNavigate();

  const instructions = [
    {
      icon: Terminal,
      title: 'webpack',
      cmd: 'webpack --profile --json > stats.json',
    },
    {
      icon: Package2,
      title: 'rollup',
      cmd: 'rollup -c --metafile metafile.json',
    },
    {
      icon: Layers,
      title: 'vite',
      cmd: 'vite build --mode production',
      sub: 'vite-plugin-bundle-analyzer 或 rollup visualizer 导出 metafile',
    },
    {
      icon: Activity,
      title: 'esbuild',
      cmd: 'esbuild app.js --metafile=metafile.json --bundle',
    },
  ];

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-slate-100 tracking-tight">Bundle 体积分析器</h1>
        <p className="mt-2 text-slate-400">
          上传 webpack / rollup / vite / esbuild 的 stats 或 metafile，离线深度分析构建产物
        </p>
      </div>

      <div className="mb-8">
        <FileUpload />
      </div>

      {graph && (
        <button
          onClick={() => navigate('/overview')}
          className="w-full mb-10 flex items-center justify-center gap-2 py-3 rounded-lg bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-400 hover:to-violet-400 text-slate-950 font-semibold transition-all"
        >
          查看分析报告
          <ArrowRight className="w-4 h-4" />
        </button>
      )}

      <div>
        <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">如何生成 stats 文件</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {instructions.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="bg-slate-900/50 border border-slate-800 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="w-4 h-4 text-cyan-400" />
                  <span className="font-semibold text-slate-200 text-sm">{item.title}</span>
                </div>
                <code className="block text-xs text-emerald-300 bg-slate-950 rounded px-2.5 py-1.5 font-mono overflow-x-auto">
                  {item.cmd}
                </code>
                {item.sub && <div className="text-[11px] text-slate-500 mt-1.5">{item.sub}</div>}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-10 p-4 bg-cyan-500/5 border border-cyan-500/20 rounded-lg">
        <div className="text-xs text-cyan-300 font-medium mb-1">💡 提示</div>
        <div className="text-sm text-slate-400">
          本工具为纯前端实现，所有数据均在浏览器本地处理，不会上传到任何服务器，可放心分析内部项目构建产物。
        </div>
      </div>
    </div>
  );
};
