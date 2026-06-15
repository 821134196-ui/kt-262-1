import type { ModuleGraph, DiagnosticItem, DiffResult } from '../types';
import { classifyGraph } from '../aggregation/classify';
import { formatBytes, formatPercent, formatDelta } from '../utils/formatBytes';

export function generateHTMLReport(
  graph: ModuleGraph,
  diagnostics: DiagnosticItem[],
  diff?: DiffResult,
): string {
  const cls = classifyGraph(graph);

  const sevColor: Record<string, string> = {
    error: '#ef4444',
    warning: '#f59e0b',
    info: '#3b82f6',
  };
  const sevLabel: Record<string, string> = { error: '错误', warning: '警告', info: '信息' };

  const diagRows = diagnostics
    .map(
      (d) => `
    <tr>
      <td style="color:${sevColor[d.severity]};font-weight:600">${sevLabel[d.severity]}</td>
      <td>${d.ruleName}</td>
      <td>${d.message}</td>
      <td>${formatBytes(d.affectedSize)}</td>
      <td>${d.suggestion}</td>
    </tr>`,
    )
    .join('');

  const chunkRows = Object.values(graph.chunks)
    .map(
      (c) => `
    <tr>
      <td>${c.name}</td>
      <td>${formatBytes(c.size)}</td>
      <td>${formatBytes(c.gzipSize)}</td>
      <td>${c.modules.length}</td>
      <td>${c.isInitial ? '✅' : '❌'}</td>
    </tr>`,
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<title>Bundle 体积分析报告</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #0f172a; color: #e2e8f0; padding: 24px; max-width: 1200px; margin: 0 auto; }
  h1 { color: #22d3ee; border-bottom: 1px solid #334155; padding-bottom: 12px; }
  h2 { color: #a5f3fc; margin-top: 32px; }
  table { border-collapse: collapse; width: 100%; margin: 12px 0; }
  th, td { border: 1px solid #334155; padding: 8px 12px; text-align: left; font-size: 14px; }
  th { background: #1e293b; color: #22d3ee; }
  tr:nth-child(even) { background: #1e293b; }
  .meta { color: #94a3b8; font-size: 13px; margin-bottom: 24px; }
  .stat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin: 16px 0; }
  .stat-card { background: #1e293b; border: 1px solid #334155; border-radius: 6px; padding: 16px; }
  .stat-value { font-size: 22px; font-weight: 700; color: #22d3ee; }
  .stat-label { font-size: 12px; color: #94a3b8; margin-top: 4px; }
  .delta-pos { color: #ef4444; }
  .delta-neg { color: #10b981; }
  footer { margin-top: 40px; color: #64748b; font-size: 12px; border-top: 1px solid #334155; padding-top: 12px; }
</style>
</head>
<body>
<h1>Bundle 体积分析报告</h1>
<div class="meta">
  生成时间: ${new Date().toLocaleString()}<br>
  打包器: ${graph.bundleInfo.bundler.toUpperCase()}
</div>

<h2>总览</h2>
<div class="stat-grid">
  <div class="stat-card"><div class="stat-value">${formatBytes(graph.bundleInfo.totalSize)}</div><div class="stat-label">原始体积</div></div>
  <div class="stat-card"><div class="stat-value">${formatBytes(graph.bundleInfo.totalGzipSize)}</div><div class="stat-label">Gzip 估算</div></div>
  <div class="stat-card"><div class="stat-value">${formatBytes(graph.bundleInfo.totalBrotliSize)}</div><div class="stat-label">Brotli 估算</div></div>
  <div class="stat-card"><div class="stat-value">${graph.bundleInfo.moduleCount}</div><div class="stat-label">模块数量</div></div>
  <div class="stat-card"><div class="stat-value">${graph.bundleInfo.chunkCount}</div><div class="stat-label">Chunk 数量</div></div>
</div>

<h2>首屏 vs 异步 Chunk</h2>
<table>
  <tr><th>类型</th><th>原始体积</th><th>Gzip</th><th>占比</th></tr>
  <tr><td>首屏 Chunk</td><td>${formatBytes(cls.initialSize)}</td><td>${formatBytes(cls.initialGzipSize)}</td><td>${formatPercent(cls.initialSize / graph.bundleInfo.totalSize)}</td></tr>
  <tr><td>异步 Chunk</td><td>${formatBytes(cls.asyncSize)}</td><td>${formatBytes(cls.asyncGzipSize)}</td><td>${formatPercent(cls.asyncSize / graph.bundleInfo.totalSize)}</td></tr>
</table>

<h2>node_modules vs 业务代码</h2>
<table>
  <tr><th>类型</th><th>原始体积</th><th>Gzip</th><th>模块数</th><th>占比</th></tr>
  <tr><td>node_modules</td><td>${formatBytes(cls.nodeModulesSize)}</td><td>${formatBytes(cls.nodeModulesGzipSize)}</td><td>${cls.nodeModuleCount}</td><td>${formatPercent(cls.nodeModulesSize / graph.bundleInfo.totalSize)}</td></tr>
  <tr><td>业务代码</td><td>${formatBytes(cls.businessCodeSize)}</td><td>${formatBytes(cls.businessCodeGzipSize)}</td><td>${cls.businessModuleCount}</td><td>${formatPercent(cls.businessCodeSize / graph.bundleInfo.totalSize)}</td></tr>
</table>

<h2>Chunk 列表</h2>
<table>
  <tr><th>Chunk 名称</th><th>原始体积</th><th>Gzip</th><th>模块数</th><th>首屏</th></tr>
  ${chunkRows}
</table>

<h2>诊断告警 (${diagnostics.length})</h2>
${diagnostics.length === 0 ? '<p>✅ 未发现诊断告警</p>' : `
<table>
  <tr><th>严重度</th><th>规则</th><th>描述</th><th>影响体积</th><th>建议</th></tr>
  ${diagRows}
</table>`}

${diff ? `<h2>构建 Diff</h2>
<p>基准构建: ${formatBytes(diff.totalBaseSize)} → 对比构建: ${formatBytes(diff.totalCompareSize)}</p>
<p>体积变化: <strong class="${diff.totalSizeDelta > 0 ? 'delta-pos' : 'delta-neg'}">${formatDelta(diff.totalSizeDelta)}</strong> (Gzip: ${formatDelta(diff.totalGzipDelta)})</p>
<p>新增: ${diff.addedCount} | 删除: ${diff.removedCount} | 变大: ${diff.increasedCount} | 变小: ${diff.decreasedCount}</p>` : ''}

<footer>由 Bundle Analyzer 自动生成</footer>
</body>
</html>`;
}
