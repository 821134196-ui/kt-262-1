export type BundlerType = 'webpack' | 'rollup' | 'vite' | 'esbuild';

export interface ModuleNode {
  id: string;
  path: string;
  size: number;
  gzipSize: number;
  brotliSize: number;
  chunks: string[];
  packageName?: string;
  packageVersion?: string;
  isEntry: boolean;
  dependencies: string[];
  importedBy: string[];
  sideEffects?: boolean;
  source?: string;
}

export interface ChunkNode {
  id: string;
  name: string;
  size: number;
  gzipSize: number;
  brotliSize: number;
  isInitial: boolean;
  isEntry: boolean;
  modules: string[];
  files: string[];
}

export interface AssetNode {
  name: string;
  size: number;
  type: 'js' | 'css' | 'image' | 'font' | 'other';
}

export interface ModuleGraph {
  modules: Record<string, ModuleNode>;
  chunks: Record<string, ChunkNode>;
  assets: AssetNode[];
  bundleInfo: {
    bundler: BundlerType;
    totalSize: number;
    totalGzipSize: number;
    totalBrotliSize: number;
    moduleCount: number;
    chunkCount: number;
  };
}

export type SizeType = 'size' | 'gzipSize' | 'brotliSize';

export interface TreemapNode {
  name: string;
  value: number;
  children?: TreemapNode[];
  moduleId?: string;
  path?: string;
  packageName?: string;
}

export type Severity = 'error' | 'warning' | 'info';

export interface DiagnosticItem {
  id: string;
  ruleId: string;
  ruleName: string;
  severity: Severity;
  message: string;
  suggestion: string;
  moduleIds: string[];
  affectedSize: number;
  data?: Record<string, unknown>;
}

export type DiffChangeType = 'added' | 'removed' | 'increased' | 'decreased' | 'unchanged';

export interface DiffItem {
  moduleId: string;
  path: string;
  changeType: DiffChangeType;
  baseSize: number;
  compareSize: number;
  sizeDelta: number;
  baseGzipSize: number;
  compareGzipSize: number;
  gzipDelta: number;
}

export interface DiffResult {
  items: DiffItem[];
  totalBaseSize: number;
  totalCompareSize: number;
  totalSizeDelta: number;
  totalBaseGzipSize: number;
  totalCompareGzipSize: number;
  totalGzipDelta: number;
  addedCount: number;
  removedCount: number;
  increasedCount: number;
  decreasedCount: number;
  unchangedCount: number;
}

export interface RegressionAlert {
  threshold: number;
  actualDelta: number;
  isRegression: boolean;
  message: string;
}
