import React, { useMemo, useState } from 'react';
import { treemap, treemapSquarify, hierarchy } from 'd3-hierarchy';
import type { TreemapNode as TreemapNodeType, SizeType, ModuleGraph } from '../types';
import { buildChunkTreemap, buildDirTreemap } from '../aggregation';
import { formatBytes } from '../utils/formatBytes';

interface TreemapProps {
  graph: ModuleGraph;
  sizeType: SizeType;
  view: 'chunk' | 'dir' | 'module';
  onSelectModule?: (moduleId: string) => void;
}

interface RectNode {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  data: TreemapNodeType;
  depth: number;
}

const COLOR_PALETTE = [
  '#22d3ee',
  '#a78bfa',
  '#f472b6',
  '#fb923c',
  '#34d399',
  '#f87171',
  '#facc15',
  '#60a5fa',
  '#4ade80',
  '#c084fc',
  '#fb7185',
  '#2dd4bf',
];

function hashColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash << 5) - hash + name.charCodeAt(i);
    hash |= 0;
  }
  return COLOR_PALETTE[Math.abs(hash) % COLOR_PALETTE.length];
}

export const Treemap: React.FC<TreemapProps> = ({ graph, sizeType, view, onSelectModule }) => {
  const [hovered, setHovered] = useState<RectNode | null>(null);
  const [dimensions] = useState({ width: 1000, height: 600 });

  const root = useMemo(() => {
    return view === 'dir' ? buildDirTreemap(graph, sizeType) : buildChunkTreemap(graph, sizeType);
  }, [graph, sizeType, view]);

  const layoutNodes = useMemo(() => {
    if (!root || !root.children || root.children.length === 0) return [];
    const rootHierarchy = hierarchy<TreemapNodeType>(root)
      .sum((d) => (d.children ? 0 : d.value || 0))
      .sort((a, b) => (b.value || 0) - (a.value || 0));
    const tree = treemap<TreemapNodeType>()
      .size([dimensions.width, dimensions.height])
      .padding(1.5)
      .round(true)
      .tile(treemapSquarify.ratio(1.6));
    tree(rootHierarchy);
    const result: RectNode[] = [];
    rootHierarchy.each((node: any) => {
      if (node.depth > 0 && !node.children) {
        result.push({
          x0: node.x0 || 0,
          y0: node.y0 || 0,
          x1: node.x1 || 0,
          y1: node.y1 || 0,
          data: node.data,
          depth: node.depth,
        });
      }
    });
    return result;
  }, [root, dimensions]);

  const getFill = (node: RectNode) => {
    const name = node.data.packageName || node.data.name;
    return hashColor(name);
  };

  return (
    <div className="relative w-full h-full">
      <svg width="100%" height={dimensions.height} viewBox={`0 0 ${dimensions.width} ${dimensions.height}`} className="bg-slate-950 rounded-lg border border-slate-800">
        {layoutNodes.map((node, i) => {
          const w = node.x1 - node.x0;
          const h = node.y1 - node.y0;
          const isHovered = hovered === node;
          const fill = getFill(node);
          return (
            <g key={i}>
              <rect
                x={node.x0}
                y={node.y0}
                width={w}
                height={h}
                fill={fill}
                fillOpacity={isHovered ? 0.9 : 0.6}
                stroke={isHovered ? '#fff' : 'rgba(15,23,42,0.8)'}
                strokeWidth={isHovered ? 2 : 1}
                style={{ cursor: node.data.moduleId ? 'pointer' : 'default', transition: 'all 0.15s ease' }}
                onMouseEnter={() => setHovered(node)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => {
                  if (node.data.moduleId && onSelectModule) {
                    onSelectModule(node.data.moduleId);
                  }
                }}
              />
              {w > 60 && h > 28 && (
                <>
                  <text
                    x={node.x0 + 6}
                    y={node.y0 + 16}
                    fill="rgba(15,23,42,0.9)"
                    fontSize={11}
                    fontWeight={600}
                    style={{ pointerEvents: 'none', textShadow: '0 1px 2px rgba(255,255,255,0.3)' }}
                  >
                    {node.data.name.length > Math.floor(w / 7) ? node.data.name.slice(0, Math.floor(w / 7)) + '…' : node.data.name}
                  </text>
                  <text x={node.x0 + 6} y={node.y0 + 30} fill="rgba(15,23,42,0.7)" fontSize={10} style={{ pointerEvents: 'none' }}>
                    {formatBytes(node.data.value || 0)}
                  </text>
                </>
              )}
            </g>
          );
        })}
      </svg>
      {hovered && (
        <div className="absolute top-3 right-3 bg-slate-900/95 border border-slate-700 rounded-md p-3 text-xs shadow-xl backdrop-blur min-w-[200px]">
          <div className="font-semibold text-cyan-300 mb-1 break-all">{hovered.data.path || hovered.data.name}</div>
          <div className="text-slate-300">
            体积: <span className="font-mono text-emerald-400">{formatBytes(hovered.data.value || 0)}</span>
          </div>
          {hovered.data.packageName && (
            <div className="text-slate-400 mt-1">包: {hovered.data.packageName}</div>
          )}
          {hovered.data.moduleId && <div className="text-slate-500 mt-1 text-[10px]">点击查看详情</div>}
        </div>
      )}
    </div>
  );
};
