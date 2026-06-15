import type { DiagnosticRule } from '../types';
import type { DiagnosticItem, ModuleGraph } from '../../types';

const LIBRARY_PACKAGES = ['lodash', 'lodash-es', 'antd', '@ant-design/icons', 'moment', 'rxjs', 'ramda'];

export const barrelImportRule: DiagnosticRule = {
  id: 'barrel-import',
  name: '全量引入',
  description: '检测业务代码中对大型库的全量 barrel import',
  defaultSeverity: 'warning',
  check(graph: ModuleGraph): DiagnosticItem[] {
    const items: DiagnosticItem[] = [];
    let idx = 0;
    Object.values(graph.modules).forEach((m) => {
      if (!m.packageName) return;
      const isLib = LIBRARY_PACKAGES.some((p) => m.packageName === p || m.packageName?.startsWith(p + '/'));
      if (!isLib) return;
      const topLevelImport =
        m.path.endsWith(`node_modules/${m.packageName}/index.js`) ||
        m.path.endsWith(`node_modules/${m.packageName}/index.mjs`) ||
        m.path.endsWith(`node_modules/${m.packageName}/main.js`) ||
        m.path.endsWith(`node_modules/${m.packageName}/dist/${m.packageName.split('/').pop()}.min.js`) ||
        m.path.endsWith(`node_modules/${m.packageName}/dist/index.js`);
      if (topLevelImport && m.size > 10000) {
        items.push({
          id: `barrel-${idx++}`,
          ruleId: 'barrel-import',
          ruleName: '全量引入',
          severity: 'warning',
          message: `可能对 ${m.packageName} 进行了全量引入，体积 ${Math.round(m.size / 1024)} KB`,
          suggestion: `使用按需引入，例如: import { fn } from '${m.packageName}/fn' 而非 import * as pkg from '${m.packageName}'`,
          moduleIds: [m.id],
          affectedSize: m.size,
          data: { packageName: m.packageName, path: m.path },
        });
      }
    });
    return items;
  },
};
