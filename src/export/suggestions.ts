import type { DiagnosticItem } from '../types';

export interface OptimizeSuggestion {
  id: string;
  title: string;
  priority: 'high' | 'medium' | 'low';
  description: string;
  estimatedSaving: number;
  action: string;
}

export function generateSuggestions(diagnostics: DiagnosticItem[]): OptimizeSuggestion[] {
  const suggestions: OptimizeSuggestion[] = [];
  let idx = 0;

  const dups = diagnostics.filter((d) => d.ruleId === 'duplicate-deps');
  dups.forEach((d) => {
    const pkgName = (d.data?.packageName as string) || '该包';
    const versions = (d.data?.versions as string[]) || [];
    suggestions.push({
      id: `sug-${idx++}`,
      title: `统一 ${pkgName} 版本 (存在 ${versions.length} 个版本)`,
      priority: 'high',
      description: `项目中同时引入了 ${pkgName} 的多个版本: ${versions.join(', ')}。这会导致重复打包，增加产物体积。`,
      estimatedSaving: Math.round(d.affectedSize / versions.length) * (versions.length - 1),
      action: `在 package.json 中使用 resolutions (Yarn) 或 overrides (npm/pnpm) 强制统一 ${pkgName} 版本，或升级所有依赖使用相同版本。`,
    });
  });

  const larges = diagnostics.filter((d) => d.ruleId === 'large-deps');
  larges.slice(0, 5).forEach((d) => {
    const pkgName = (d.data?.packageName as string) || '该依赖';
    suggestions.push({
      id: `sug-${idx++}`,
      title: `优化大型依赖 ${pkgName}`,
      priority: d.affectedSize >= 500 * 1024 ? 'high' : 'medium',
      description: `${pkgName} 体积过大 (${Math.round(d.affectedSize / 1024)} KB)，对打包产物有显著影响。`,
      estimatedSaving: Math.round(d.affectedSize * 0.3),
      action: `1) 考虑替换为更轻量的方案，如 dayjs 替代 moment；2) 检查是否可以按需引入而非全量引入；3) 评估是否真的需要该依赖。`,
    });
  });

  const barrels = diagnostics.filter((d) => d.ruleId === 'barrel-import');
  if (barrels.length > 0) {
    const saving = barrels.reduce((sum, d) => sum + d.affectedSize, 0);
    suggestions.push({
      id: `sug-${idx++}`,
      title: `修复 ${barrels.length} 处全量引入`,
      priority: 'medium',
      description: '检测到对大型工具库使用了全量 barrel import，导致不必要的代码被打包。',
      estimatedSaving: Math.round(saving * 0.5),
      action: '改为按需引入具体方法，例如使用 `import { debounce } from "lodash-es/debounce"` 而非 `import _ from "lodash-es"`。',
    });
  }

  const ts = diagnostics.filter((d) => d.ruleId === 'no-tree-shaking');
  if (ts.length > 0) {
    suggestions.push({
      id: `sug-${idx++}`,
      title: `优化 Tree-shaking 配置`,
      priority: 'low',
      description: `${ts.length} 个模块可能未被有效 tree-shake。`,
      estimatedSaving: Math.round(ts.reduce((s, d) => s + d.affectedSize, 0) * 0.2),
      action: '检查相关 package.json 的 `sideEffects` 字段是否正确配置，同时确保打包器的 usedExports / sideEffects 优化已开启。',
    });
  }

  if (suggestions.length === 0) {
    suggestions.push({
      id: `sug-${idx++}`,
      title: '当前构建体积健康',
      priority: 'low',
      description: '未检测到明显的体积问题，继续保持良好的工程习惯。',
      estimatedSaving: 0,
      action: '定期运行 Bundle Analyzer 监控体积变化，设置 CI 体积回归阈值告警。',
    });
  }

  suggestions.sort((a, b) => {
    const pOrder = { high: 0, medium: 1, low: 2 };
    return pOrder[a.priority] - pOrder[b.priority] || b.estimatedSaving - a.estimatedSaving;
  });
  return suggestions;
}
