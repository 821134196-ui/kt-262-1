import type { ModuleGraph, DiagnosticItem } from '../types';
import { DIAGNOSTIC_RULES } from './rules';
import type { DiagnosticOptions, DiagnosticRule } from './types';

export function runDiagnostics(
  graph: ModuleGraph,
  options: DiagnosticOptions = {},
): DiagnosticItem[] {
  const results: DiagnosticItem[] = [];
  const disabled = new Set(options.disabledRules || []);
  DIAGNOSTIC_RULES.forEach((rule) => {
    if (disabled.has(rule.id)) return;
    const ruleOpts = options.ruleOptions?.[rule.id];
    try {
      const items = rule.check(graph, ruleOpts);
      items.forEach((item) => {
        if (options.severityOverrides?.[rule.id]) {
          item.severity = options.severityOverrides[rule.id];
        }
      });
      results.push(...items);
    } catch (e) {
      console.error(`Rule ${rule.id} failed:`, e);
    }
  });
  return results.sort((a, b) => {
    const order = { error: 0, warning: 1, info: 2 };
    return order[a.severity] - order[b.severity] || b.affectedSize - a.affectedSize;
  });
}

export function getRuleById(id: string): DiagnosticRule | undefined {
  return DIAGNOSTIC_RULES.find((r) => r.id === id);
}

export function getAllRules(): DiagnosticRule[] {
  return DIAGNOSTIC_RULES;
}
