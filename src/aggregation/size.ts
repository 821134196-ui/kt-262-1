import type { ModuleGraph, ModuleNode, SizeType } from '../types';

export function sumSizes(
  modules: ModuleNode[],
  sizeType: SizeType = 'size',
): number {
  return modules.reduce((sum, m) => sum + (m[sizeType] || 0), 0);
}

export function getTotalSize(graph: ModuleGraph, sizeType: SizeType = 'size'): number {
  return graph.bundleInfo[sizeType === 'size' ? 'totalSize' : sizeType === 'gzipSize' ? 'totalGzipSize' : 'totalBrotliSize'];
}

export function recomputeTotals(graph: ModuleGraph): ModuleGraph {
  let totalSize = 0;
  let totalGzipSize = 0;
  let totalBrotliSize = 0;
  Object.values(graph.modules).forEach((m) => {
    totalSize += m.size;
    totalGzipSize += m.gzipSize;
    totalBrotliSize += m.brotliSize;
  });
  return {
    ...graph,
    bundleInfo: {
      ...graph.bundleInfo,
      totalSize,
      totalGzipSize,
      totalBrotliSize,
    },
  };
}
