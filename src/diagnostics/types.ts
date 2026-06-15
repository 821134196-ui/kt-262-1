import type { ModuleGraph, Severity, DiagnosticItem } from '../types';

export interface DiagnosticRule {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly defaultSeverity: Severity;
  check(graph: ModuleGraph, options?: Record<string, unknown>): DiagnosticItem[];
}

export interface DiagnosticOptions {
  severityOverrides?: Record<string, Severity>;
  ruleOptions?: Record<string, Record<string, unknown>>;
  disabledRules?: string[];
}
