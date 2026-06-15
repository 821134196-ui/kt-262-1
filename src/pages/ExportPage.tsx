import React, { useMemo, useState } from 'react';
import { useAnalyzerStore } from '../store/analyzerStore';
import {
  generateMarkdownReport,
  generateHTMLReport,
  generateModuleCSV,
  generateChunkCSV,
  generateDiagnosticsCSV,
  generateDiffCSV,
  generateSuggestions,
} from '../export';
import { downloadFile } from '../utils/file';
import { FileText, FileCode, Table2, Lightbulb, Download, Check } from 'lucide-react';
import { formatBytes } from '../utils/formatBytes';
import type { OptimizeSuggestion } from '../export/suggestions';

type ExportType = 'markdown' | 'html' | 'modules' | 'chunks' | 'diagnostics' | 'diff' | 'suggestions';

const exportItems: Array<{ type: ExportType; label: string; desc: string; icon: any; ext: string }> = [
  { type: 'markdown', label: 'Markdown 报告', desc: '完整分析报告，含统计数据、诊断和优化建议', icon: FileText, ext: 'md' },
  { type: 'html', label: 'HTML 报告', desc: '带深色主题样式的独立 HTML 报告', icon: FileCode, ext: 'html' },
  { type: 'modules', label: '模块明细 CSV', desc: '所有模块的体积、包信息、Chunk 归属', icon: Table2, ext: 'csv' },
  { type: 'chunks', label: 'Chunk 明细 CSV', desc: '所有 Chunk 的体积和模块构成', icon: Table2, ext: 'csv' },
  { type: 'diagnostics', label: '诊断结果 CSV', desc: '所有诊断告警的规则、级别、模块', icon: Table2, ext: 'csv' },
  { type: 'diff', label: 'Diff 明细 CSV', desc: '两次构建对比的新增/删除/变化模块', icon: Table2, ext: 'csv' },
  { type: 'suggestions', label: '优化建议清单', desc: '基于诊断生成的可执行优化建议', icon: Lightbulb, ext: 'md' },
];

function suggestionsToMarkdown(list: OptimizeSuggestion[]): string {
  const priorityLabel = { high: '高', medium: '中', low: '低' };
  const totalSaving = list.reduce((s, x) => s + x.estimatedSaving, 0);
  let md = `# 优化建议清单\n\n`;
  md += `> 共 ${list.length} 条建议，预估可节省约 **${formatBytes(totalSaving)}**\n\n`;
  md += `---\n\n`;
  list.forEach((s, i) => {
    md += `## ${i + 1}. ${s.title}\n\n`;
    md += `- **优先级**: ${priorityLabel[s.priority]}\n`;
    md += `- **预估节省**: ${formatBytes(s.estimatedSaving)}\n\n`;
    md += `${s.description}\n\n`;
    md += `**执行方案**:\n${s.action}\n\n`;
  });
  return md;
}

export const ExportPage: React.FC = () => {
  const graph = useAnalyzerStore((s) => s.graph!);
  const diagnostics = useAnalyzerStore((s) => s.diagnostics);
  const diff = useAnalyzerStore((s) => s.diff);
  const [exported, setExported] = useState<Set<ExportType>>(new Set());

  const suggestions = useMemo(() => generateSuggestions(diagnostics), [diagnostics]);
  const suggestionsMarkdown = useMemo(() => suggestionsToMarkdown(suggestions), [suggestions]);

  function handleExport(type: ExportType) {
    let content = '';
    const filename = `bundle-report-${Date.now()}`;
    let mime = 'text/plain';

    switch (type) {
      case 'markdown':
        content = generateMarkdownReport(graph, diagnostics, diff);
        downloadFile(content, `${filename}.md`, 'text/markdown');
        break;
      case 'html':
        content = generateHTMLReport(graph, diagnostics, diff);
        downloadFile(content, `${filename}.html`, 'text/html');
        break;
      case 'modules':
        content = generateModuleCSV(graph);
        downloadFile(content, `${filename}-modules.csv`, 'text/csv');
        break;
      case 'chunks':
        content = generateChunkCSV(graph);
        downloadFile(content, `${filename}-chunks.csv`, 'text/csv');
        break;
      case 'diagnostics':
        content = generateDiagnosticsCSV(diagnostics);
        downloadFile(content, `${filename}-diagnostics.csv`, 'text/csv');
        break;
      case 'diff':
        if (!diff) return;
        content = generateDiffCSV(diff);
        downloadFile(content, `${filename}-diff.csv`, 'text/csv');
        break;
      case 'suggestions':
        content = suggestionsMarkdown;
        downloadFile(content, `${filename}-suggestions.md`, 'text/markdown');
        break;
    }

    setExported((prev) => new Set(prev).add(type));
    setTimeout(() => {
      setExported((prev) => {
        const next = new Set(prev);
        next.delete(type);
        return next;
      });
    }, 2000);
  }

  const diffAvailable = !!diff;
  const totalSaving = suggestions.reduce((s, x) => s + x.estimatedSaving, 0);

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="mb-4 flex-shrink-0">
        <h2 className="text-lg font-semibold text-slate-100">报告导出</h2>
        <p className="text-sm text-slate-400">导出多种格式的分析报告和数据明细</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 flex-1 overflow-auto content-start">
        {exportItems.map((item) => {
          const Icon = item.icon;
          const isDisabled = item.type === 'diff' && !diffAvailable;
          const done = exported.has(item.type);
          return (
            <div
              key={item.type}
              className={`bg-slate-900/50 border border-slate-800 rounded-lg p-4 transition ${
                isDisabled ? 'opacity-50' : 'hover:border-cyan-500/40 hover:bg-slate-900/80'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className={`flex-shrink-0 w-9 h-9 rounded-md flex items-center justify-center border ${
                    item.type === 'diff' || item.type === 'modules' || item.type === 'chunks' || item.type === 'diagnostics'
                      ? 'bg-violet-500/10 text-violet-400 border-violet-500/30'
                      : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-200">{item.label}</div>
                    <div className="text-xs text-slate-500 mt-1 leading-relaxed">{item.desc}</div>
                    {item.type === 'diff' && !diffAvailable && (
                      <div className="text-xs text-amber-400 mt-1.5">需要先进行两次构建对比</div>
                    )}
                    {item.type === 'suggestions' && (
                      <div className="text-xs text-emerald-400 mt-1.5">
                        共 {suggestions.length} 条建议 · 预估节省 {formatBytes(totalSaving)}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => handleExport(item.type)}
                  disabled={isDisabled}
                  className={`flex-shrink-0 px-3 py-1.5 text-xs rounded-md flex items-center gap-1.5 transition ${
                    done
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      : isDisabled
                      ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
                      : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/30'
                  }`}
                >
                  {done ? (
                    <>
                      <Check className="w-3 h-3" />
                      已导出
                    </>
                  ) : (
                    <>
                      <Download className="w-3 h-3" />
                      导出
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 pt-4 border-t border-slate-800 flex-shrink-0">
        <div className="text-xs text-slate-500 leading-relaxed">
          <span className="text-slate-400 font-medium">隐私说明：</span>
          所有导出操作完全在浏览器本地执行，stats 文件和分析数据不会上传至任何服务器。
        </div>
      </div>
    </div>
  );
};
