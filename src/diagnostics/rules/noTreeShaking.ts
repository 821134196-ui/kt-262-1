import type { DiagnosticRule } from '../types';
import type { DiagnosticItem, ModuleGraph } from '../../types';

export const noTreeShakingRule: DiagnosticRule = {
  id: 'no-tree-shaking',
  name: '未 Tree-shaking 副作用模块',
  description: '检测被标记为有副作用但可能可优化的模块',
  defaultSeverity: 'warning',
  check(graph: ModuleGraph): DiagnosticItem[] {
    const items: DiagnosticItem[] = [];
    let idx = 0;
    Object.values(graph.modules).forEach((m) => {
      if (!m.packageName || m.importedBy.length === 0) return;
      const filename = m.path.split('/').pop() || '';
      const looksLikeBarrel =
        filename === 'index.js' ||
        filename === 'index.mjs' ||
        filename === 'main.js' ||
        filename === 'main.mjs';
      if (looksLikeBarrel && m.size > 5000) {
        items.push({
          id: `ts-${idx++}`,
          ruleId: 'no-tree-shaking',
          ruleName: '未 Tree-shaking 副作用模块',
          severity: 'warning',
          message: `模块 ${m.packageName} 的入口文件 ${filename} 体积较大 (${Math.round(m.size / 1024)} KB)，可能未被有效 tree-shake`,
          suggestion: '检查 package.json 的 sideEffects 配置，或改为按需引入具体子模块而非 import 整个包',
          moduleIds: [m.id],
          affectedSize: m.size,
          data: { path: m.path, packageName: m.packageName },
        });
      }
    });
    return items;
  },
};
