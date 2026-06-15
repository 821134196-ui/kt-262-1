import type { DiagnosticRule } from '../types';
import type { DiagnosticItem, ModuleGraph } from '../../types';

export const duplicateDepsRule: DiagnosticRule = {
  id: 'duplicate-deps',
  name: '重复依赖（多版本同包）',
  description: '检测同一 npm 包的多个版本被同时打包',
  defaultSeverity: 'error',
  check(graph: ModuleGraph): DiagnosticItem[] {
    const pkgVersions = new Map<string, Map<string, string[]>>();
    Object.values(graph.modules).forEach((m) => {
      if (!m.packageName) return;
      if (!pkgVersions.has(m.packageName)) {
        pkgVersions.set(m.packageName, new Map());
      }
      const versionMap = pkgVersions.get(m.packageName)!;
      const v = m.packageVersion || 'unknown';
      if (!versionMap.has(v)) {
        versionMap.set(v, []);
      }
      versionMap.get(v)!.push(m.id);
    });
    const items: DiagnosticItem[] = [];
    let idx = 0;
    pkgVersions.forEach((versionMap, pkgName) => {
      if (versionMap.size > 1) {
        const moduleIds: string[] = [];
        const versionInfo: string[] = [];
        let affectedSize = 0;
        versionMap.forEach((ids, version) => {
          moduleIds.push(...ids);
          ids.forEach((id) => {
            if (graph.modules[id]) affectedSize += graph.modules[id].size;
          });
          versionInfo.push(`${version} (${ids.length} modules)`);
        });
        items.push({
          id: `dup-${idx++}`,
          ruleId: 'duplicate-deps',
          ruleName: '重复依赖（多版本同包）',
          severity: 'error',
          message: `包 "${pkgName}" 存在 ${versionMap.size} 个版本: ${versionInfo.join(', ')}`,
          suggestion: `统一 ${pkgName} 的版本，使用 resolutions/overrides 或升级依赖，可节省约 ${Math.round(affectedSize / versionMap.size) * (versionMap.size - 1)} bytes`,
          moduleIds,
          affectedSize,
          data: { packageName: pkgName, versions: Array.from(versionMap.keys()) },
        });
      }
    });
    return items;
  },
};
