import type { DiagnosticRule } from '../types';
import type { DiagnosticItem, ModuleGraph } from '../../types';

const LARGE_THRESHOLD = 100 * 1024;

export const largeDepsRule: DiagnosticRule = {
  id: 'large-deps',
  name: '超大依赖',
  description: '检测体积超过 100KB 的单个依赖包',
  defaultSeverity: 'warning',
  check(graph: ModuleGraph, options?: Record<string, unknown>): DiagnosticItem[] {
    const threshold = (options?.threshold as number) || LARGE_THRESHOLD;
    const pkgSizes = new Map<string, { size: number; gzipSize: number; moduleIds: string[] }>();
    Object.values(graph.modules).forEach((m) => {
      if (!m.packageName) return;
      if (!pkgSizes.has(m.packageName)) {
        pkgSizes.set(m.packageName, { size: 0, gzipSize: 0, moduleIds: [] });
      }
      const info = pkgSizes.get(m.packageName)!;
      info.size += m.size;
      info.gzipSize += m.gzipSize;
      info.moduleIds.push(m.id);
    });
    const items: DiagnosticItem[] = [];
    let idx = 0;
    pkgSizes.forEach((info, pkgName) => {
      if (info.size >= threshold) {
        items.push({
          id: `large-${idx++}`,
          ruleId: 'large-deps',
          ruleName: '超大依赖',
          severity: info.size >= 500 * 1024 ? 'error' : 'warning',
          message: `依赖 "${pkgName}" 体积过大: ${Math.round(info.size / 1024)} KB (Gzip: ${Math.round(info.gzipSize / 1024)} KB)`,
          suggestion: `考虑使用更轻量的替代方案、按需引入或 code splitting，体积超过阈值 ${Math.round(threshold / 1024)} KB`,
          moduleIds: info.moduleIds,
          affectedSize: info.size,
          data: { packageName: pkgName, size: info.size, gzipSize: info.gzipSize, threshold },
        });
      }
    });
    items.sort((a, b) => b.affectedSize - a.affectedSize);
    return items;
  },
};
