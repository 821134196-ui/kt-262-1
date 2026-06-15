import type { ModuleGraph, ModuleNode, SizeType, TreemapNode } from '../types';

export interface DirGroup {
  path: string;
  size: number;
  modules: ModuleNode[];
  children: Record<string, DirGroup>;
}

export function groupByDir(
  graph: ModuleGraph,
  sizeType: SizeType = 'size',
): DirGroup {
  const root: DirGroup = { path: '/', size: 0, modules: [], children: {} };
  Object.values(graph.modules).forEach((m) => {
    const parts = m.path.split('/').filter(Boolean);
    let current = root;
    current.size += m[sizeType] || 0;
    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i];
      if (!current.children[part]) {
        current.children[part] = { path: part, size: 0, modules: [], children: {} };
      }
      current = current.children[part];
      current.size += m[sizeType] || 0;
    }
    current.modules.push(m);
  });
  return root;
}

export function buildDirTreemap(
  graph: ModuleGraph,
  sizeType: SizeType = 'size',
): TreemapNode {
  const dirGroup = groupByDir(graph, sizeType);
  return convertDirGroup(dirGroup, sizeType, '/');
}

function convertDirGroup(
  dir: DirGroup,
  sizeType: SizeType,
  path: string,
): TreemapNode {
  const node: TreemapNode = {
    name: dir.path === '/' ? 'root' : dir.path,
    value: 0,
    children: [],
  };
  let total = 0;
  Object.values(dir.children).forEach((child) => {
    const childNode = convertDirGroup(child, sizeType, path + '/' + child.path);
    node.children?.push(childNode);
    total += childNode.value;
  });
  dir.modules.forEach((m) => {
    node.children?.push({
      name: m.path.split('/').pop() || m.path,
      value: m[sizeType] || 0,
      moduleId: m.id,
      path: m.path,
      packageName: m.packageName,
    });
    total += m[sizeType] || 0;
  });
  node.value = total;
  return node;
}
