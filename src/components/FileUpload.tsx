import React, { useCallback, useState } from 'react';
import { Upload, FileJson, Sparkles } from 'lucide-react';
import { readFileAsJSON } from '../utils/file';
import { useAnalyzerStore } from '../store/analyzerStore';
import { Alert } from './Alert';

interface FileUploadProps {
  isBase?: boolean;
  label?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({ isBase = false, label }) => {
  const [isDragging, setIsDragging] = useState(false);
  const loadGraph = useAnalyzerStore((s) => s.loadGraph);
  const loadSample = useAnalyzerStore((s) => s.loadSample);
  const error = useAnalyzerStore((s) => s.error);
  const setError = useAnalyzerStore((s) => s.setError);
  const graph = useAnalyzerStore((s) => (isBase ? s.baseGraph : s.graph));

  const handleFile = useCallback(
    async (file: File) => {
      try {
        setError(null);
        const data = await readFileAsJSON(file);
        loadGraph(data, isBase);
      } catch (e) {
        setError((e as Error).message);
      }
    },
    [loadGraph, isBase, setError],
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const onChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  return (
    <div className="w-full">
      {label && <div className="text-sm text-slate-300 mb-2 font-medium">{label}</div>}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${
          isDragging
            ? 'border-cyan-400 bg-cyan-500/10 scale-[1.01]'
            : 'border-slate-600 hover:border-slate-500 bg-slate-900/40'
        }`}
      >
        <input
          type="file"
          accept=".json,application/json"
          onChange={onChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div className="flex flex-col items-center gap-3 pointer-events-none">
          {graph ? (
            <div className="flex items-center gap-2 text-emerald-400">
              <FileJson className="w-10 h-10" />
              <div className="text-left">
                <div className="font-semibold">已加载 stats 文件</div>
                <div className="text-xs text-slate-400">
                  {graph.bundleInfo.bundler.toUpperCase()} · {graph.bundleInfo.moduleCount} 模块 ·{' '}
                  {graph.bundleInfo.chunkCount} Chunk
                </div>
              </div>
            </div>
          ) : (
            <>
              <Upload className={`w-12 h-12 ${isDragging ? 'text-cyan-400' : 'text-slate-500'}`} />
              <div>
                <div className="text-slate-200 font-medium mb-1">拖拽 stats/metafile JSON 文件到此处</div>
                <div className="text-xs text-slate-500">或点击选择文件 · 支持 webpack / rollup / vite / esbuild</div>
              </div>
            </>
          )}
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <button
          onClick={() => loadSample(isBase)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
        >
          <Sparkles className="w-3.5 h-3.5" />
          加载示例数据
        </button>
      </div>
      {error && (
        <Alert severity="error" message={error} onClose={() => setError(null)} className="mt-3" />
      )}
    </div>
  );
};
