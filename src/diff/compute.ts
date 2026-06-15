import type { ModuleGraph, DiffResult, DiffItem, DiffChangeType } from '../types';

function getChangeType(
  baseExists: boolean,
  compareExists: boolean,
  baseSize: number,
  compareSize: number,
): DiffChangeType {
  if (!baseExists && compareExists) return 'added';
  if (baseExists && !compareExists) return 'removed';
  if (compareSize > baseSize) return 'increased';
  if (compareSize < baseSize) return 'decreased';
  return 'unchanged';
}

export function computeDiff(baseGraph: ModuleGraph, compareGraph: ModuleGraph): DiffResult {
  const allIds = new Set<string>();
  Object.keys(baseGraph.modules).forEach((id) => allIds.add(id));
  Object.keys(compareGraph.modules).forEach((id) => allIds.add(id));

  const items: DiffItem[] = [];
  let addedCount = 0;
  let removedCount = 0;
  let increasedCount = 0;
  let decreasedCount = 0;
  let unchangedCount = 0;
  let totalBaseSize = 0;
  let totalCompareSize = 0;
  let totalBaseGzip = 0;
  let totalCompareGzip = 0;

  allIds.forEach((id) => {
    const baseMod = baseGraph.modules[id];
    const cmpMod = compareGraph.modules[id];
    const baseExists = !!baseMod;
    const cmpExists = !!cmpMod;
    const baseSize = baseMod?.size || 0;
    const cmpSize = cmpMod?.size || 0;
    const baseGz = baseMod?.gzipSize || 0;
    const cmpGz = cmpMod?.gzipSize || 0;
    const changeType = getChangeType(baseExists, cmpExists, baseSize, cmpSize);
    switch (changeType) {
      case 'added':
        addedCount++;
        break;
      case 'removed':
        removedCount++;
        break;
      case 'increased':
        increasedCount++;
        break;
      case 'decreased':
        decreasedCount++;
        break;
      default:
        unchangedCount++;
    }
    totalBaseSize += baseSize;
    totalCompareSize += cmpSize;
    totalBaseGzip += baseGz;
    totalCompareGzip += cmpGz;
    items.push({
      moduleId: id,
      path: (baseMod || cmpMod)?.path || id,
      changeType,
      baseSize,
      compareSize: cmpSize,
      sizeDelta: cmpSize - baseSize,
      baseGzipSize: baseGz,
      compareGzipSize: cmpGz,
      gzipDelta: cmpGz - baseGz,
    });
  });

  items.sort((a, b) => Math.abs(b.sizeDelta) - Math.abs(a.sizeDelta));

  return {
    items,
    totalBaseSize,
    totalCompareSize,
    totalSizeDelta: totalCompareSize - totalBaseSize,
    totalBaseGzipSize: totalBaseGzip,
    totalCompareGzipSize: totalCompareGzip,
    totalGzipDelta: totalCompareGzip - totalBaseGzip,
    addedCount,
    removedCount,
    increasedCount,
    decreasedCount,
    unchangedCount,
  };
}
