import type { ModuleGraph, DiffResult, DiagnosticItem } from '../types';
import { formatBytes } from '../utils/formatBytes';

function escapeCSV(str: string): string {
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateModuleCSV(graph: ModuleGraph): string {
  const lines = [
    ['Module ID', 'Path', 'Package', 'Version', 'Size(B)', 'Gzip(B)', 'Brotli(B)', 'Size(Readable)', 'Chunks', 'Is Entry', 'Deps Count', 'Imported By Count'].map(escapeCSV).join(','),
  ];
  Object.values(graph.modules).forEach((m) => {
    lines.push(
      [
        m.id,
        m.path,
        m.packageName || '',
        m.packageVersion || '',
        String(m.size),
        String(m.gzipSize),
        String(m.brotliSize),
        formatBytes(m.size),
        m.chunks.join(';'),
        m.isEntry ? 'yes' : 'no',
        String(m.dependencies.length),
        String(m.importedBy.length),
      ]
        .map(escapeCSV)
        .join(','),
    );
  });
  return lines.join('\n');
}

export function generateChunkCSV(graph: ModuleGraph): string {
  const lines = [
    ['Chunk ID', 'Name', 'Size(B)', 'Gzip(B)', 'Brotli(B)', 'Modules', 'Is Initial', 'Is Entry', 'Files'].map(escapeCSV).join(','),
  ];
  Object.values(graph.chunks).forEach((c) => {
    lines.push(
      [
        c.id,
        c.name,
        String(c.size),
        String(c.gzipSize),
        String(c.brotliSize),
        String(c.modules.length),
        c.isInitial ? 'yes' : 'no',
        c.isEntry ? 'yes' : 'no',
        c.files.join(';'),
      ]
        .map(escapeCSV)
        .join(','),
    );
  });
  return lines.join('\n');
}

export function generateDiagnosticsCSV(diagnostics: DiagnosticItem[]): string {
  const lines = [
    ['ID', 'Rule ID', 'Rule Name', 'Severity', 'Message', 'Suggestion', 'Affected Size', 'Module IDs'].map(escapeCSV).join(','),
  ];
  diagnostics.forEach((d) => {
    lines.push(
      [d.id, d.ruleId, d.ruleName, d.severity, d.message, d.suggestion, String(d.affectedSize), d.moduleIds.join(';')]
        .map(escapeCSV)
        .join(','),
    );
  });
  return lines.join('\n');
}

export function generateDiffCSV(diff: DiffResult): string {
  const lines = [
    ['Module ID', 'Path', 'Change Type', 'Base Size', 'Compare Size', 'Size Delta', 'Base Gzip', 'Compare Gzip', 'Gzip Delta'].map(escapeCSV).join(','),
  ];
  diff.items.forEach((item) => {
    lines.push(
      [
        item.moduleId,
        item.path,
        item.changeType,
        String(item.baseSize),
        String(item.compareSize),
        String(item.sizeDelta),
        String(item.baseGzipSize),
        String(item.compareGzipSize),
        String(item.gzipDelta),
      ]
        .map(escapeCSV)
        .join(','),
    );
  });
  return lines.join('\n');
}
