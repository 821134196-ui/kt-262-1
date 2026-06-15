import type { ModuleGraph, DiagnosticItem, DiffResult } from '../types';
import { classifyGraph } from '../aggregation/classify';
import { formatBytes, formatPercent, formatDelta } from '../utils/formatBytes';

export function generateMarkdownReport(
  graph: ModuleGraph,
  diagnostics: DiagnosticItem[],
  diff?: DiffResult,
): string {
  const cls = classifyGraph(graph);
  const lines: string[] = [];

  lines.push('# Bundle 体积分析报告');
  lines.push('');
  lines.push(`> 生成时间: ${new Date().toLocaleString()}`);
  lines.push(`> 打包器: ${graph.bundleInfo.bundler.toUpperCase()}`);
  lines.push('');
  lines.push('## 总览');
  lines.push('');
  lines.push('| 指标 | 值 |');
  lines.push('|------|-----|');
  lines.push(`| 原始体积 | **${formatBytes(graph.bundleInfo.totalSize)}** |`);
  lines.push(`| Gzip 估算 | **${formatBytes(graph.bundleInfo.totalGzipSize)}** |`);
  lines.push(`| Brotli 估算 | **${formatBytes(graph.bundleInfo.totalBrotliSize)}** |`);
  lines.push(`| 模块数量 | ${graph.bundleInfo.moduleCount} |`);
  lines.push(`| Chunk 数量 | ${graph.bundleInfo.chunkCount} |`);
  lines.push('');

  lines.push('## 首屏 vs 异步 Chunk');
  lines.push('');
  lines.push('| 类型 | 原始体积 | Gzip | 占比 |');
  lines.push('|------|----------|------|------|');
  lines.push(
    `| 首屏 Chunk | ${formatBytes(cls.initialSize)} | ${formatBytes(cls.initialGzipSize)} | ${formatPercent(
      cls.initialSize / graph.bundleInfo.totalSize,
    )} |`,
  );
  lines.push(
    `| 异步 Chunk | ${formatBytes(cls.asyncSize)} | ${formatBytes(cls.asyncGzipSize)} | ${formatPercent(
      cls.asyncSize / graph.bundleInfo.totalSize,
    )} |`,
  );
  lines.push('');

  lines.push('## node_modules vs 业务代码');
  lines.push('');
  lines.push('| 类型 | 原始体积 | Gzip | 模块数 | 占比 |');
  lines.push('|------|----------|------|--------|------|');
  lines.push(
    `| node_modules | ${formatBytes(cls.nodeModulesSize)} | ${formatBytes(cls.nodeModulesGzipSize)} | ${cls.nodeModuleCount} | ${formatPercent(
      cls.nodeModulesSize / graph.bundleInfo.totalSize,
    )} |`,
  );
  lines.push(
    `| 业务代码 | ${formatBytes(cls.businessCodeSize)} | ${formatBytes(cls.businessCodeGzipSize)} | ${cls.businessModuleCount} | ${formatPercent(
      cls.businessCodeSize / graph.bundleInfo.totalSize,
    )} |`,
  );
  lines.push('');

  lines.push('## Chunk 列表');
  lines.push('');
  lines.push('| Chunk 名称 | 原始体积 | Gzip | 模块数 | 首屏 |');
  lines.push('|-----------|----------|------|--------|------|');
  Object.values(graph.chunks).forEach((c) => {
    lines.push(
      `| ${c.name} | ${formatBytes(c.size)} | ${formatBytes(c.gzipSize)} | ${c.modules.length} | ${c.isInitial ? '✅' : '❌'} |`,
    );
  });
  lines.push('');

  lines.push('## 诊断告警');
  lines.push('');
  if (diagnostics.length === 0) {
    lines.push('✅ 未发现诊断告警');
  } else {
    lines.push(`共发现 **${diagnostics.length}** 条告警`);
    lines.push('');
    lines.push('| 严重度 | 规则 | 描述 | 影响体积 | 建议 |');
    lines.push('|--------|------|------|----------|------|');
    diagnostics.forEach((d) => {
      const sev = d.severity === 'error' ? '🔴 错误' : d.severity === 'warning' ? '🟡 警告' : '🔵 信息';
      lines.push(
        `| ${sev} | ${d.ruleName} | ${d.message} | ${formatBytes(d.affectedSize)} | ${d.suggestion} |`,
      );
    });
  }
  lines.push('');

  if (diff) {
    lines.push('## 构建 Diff');
    lines.push('');
    lines.push(`- 基准构建: ${formatBytes(diff.totalBaseSize)} → 对比构建: ${formatBytes(diff.totalCompareSize)}`);
    lines.push(`- 体积变化: **${formatDelta(diff.totalSizeDelta)}** (Gzip: ${formatDelta(diff.totalGzipDelta)})`);
    lines.push(`- 新增模块: ${diff.addedCount} | 删除模块: ${diff.removedCount} | 变大: ${diff.increasedCount} | 变小: ${diff.decreasedCount}`);
    lines.push('');
  }

  lines.push('---');
  lines.push('*由 Bundle Analyzer 自动生成*');

  return lines.join('\n');
}
