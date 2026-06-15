import type { ModuleGraph, ChunkNode, ModuleNode, SizeType, TreemapNode } from '../types';

export interface ChunkGroup {
  chunk: ChunkNode;
  modules: ModuleNode[];
}

export function groupByChunk(graph: ModuleGraph): ChunkGroup[] {
  return Object.values(graph.chunks).map((chunk) => ({
    chunk,
    modules: chunk.modules.map((mid) => graph.modules[mid]).filter(Boolean),
  }));
}

export function buildChunkTreemap(
  graph: ModuleGraph,
  sizeType: SizeType = 'size',
): TreemapNode {
  const root: TreemapNode = {
    name: 'bundle',
    value: 0,
    children: [],
  };
  let total = 0;
  Object.values(graph.chunks).forEach((chunk) => {
    const chunkNode: TreemapNode = {
      name: chunk.name,
      value: chunk[sizeType] || 0,
      children: [],
    };
    total += chunkNode.value;
    chunk.modules.forEach((mid) => {
      const m = graph.modules[mid];
      if (m) {
        const pkgName = m.packageName || 'business';
        let pkgNode = chunkNode.children?.find((c) => c.name === pkgName);
        if (!pkgNode) {
          pkgNode = { name: pkgName, value: 0, children: [] };
          chunkNode.children?.push(pkgNode);
        }
        pkgNode.children?.push({
          name: m.path.split('/').pop() || m.path,
          value: m[sizeType] || 0,
          moduleId: m.id,
          path: m.path,
          packageName: m.packageName,
        });
        pkgNode.value += m[sizeType] || 0;
      }
    });
    root.children?.push(chunkNode);
  });
  root.value = total;
  return root;
}
