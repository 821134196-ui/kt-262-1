import React, { useMemo, useState } from 'react';
import { partition, hierarchy } from 'd3-hierarchy';
import type { TreemapNode as TreemapNodeType, SizeType, ModuleGraph } from '../types';
import { buildChunkTreemap } from '../aggregation';
import { formatBytes } from '../utils/formatBytes';

interface SunburstProps {
  graph: ModuleGraph;
  sizeType: SizeType;
  onSelectModule?: (moduleId: string) => void;
}

const COLOR_PALETTE = ['#22d3ee', '#a78bfa', '#f472b6', '#fb923c', '#34d399', '#f87171', '#facc15', '#60a5fa'];

function hashColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash << 5) - hash + name.charCodeAt(i);
    hash |= 0;
  }
  return COLOR_PALETTE[Math.abs(hash) % COLOR_PALETTE.length];
}

export const Sunburst: React.FC<SunburstProps> = ({ graph, sizeType, onSelectModule }) => {
  const [hovered, setHovered] = useState<any>(null);
  const [dim] = useState(600);
  const radius = dim / 2;

  const arcs = useMemo(() => {
    const rootNode = buildChunkTreemap(graph, sizeType);
    if (!rootNode.children) return [];
    const root = hierarchy<TreemapNodeType>(rootNode)
      .sum((d) => (d.children ? 0 : d.value || 0))
      .sort((a, b) => (b.value || 0) - (a.value || 0));
    const part = partition<TreemapNodeType>().size([2 * Math.PI, radius]);
    part(root);
    const result: any[] = [];
    root.each((node: any) => {
      if (node.depth === 0) return;
      result.push(node);
    });
    return result;
  }, [graph, sizeType]);

  function arcPath(node: any): string {
    const x0 = node.x0;
    const x1 = node.x1;
    const y0 = node.y0 + 20;
    const y1 = node.y1;
    if (y1 <= y0) return '';
    const largeArc = x1 - x0 > Math.PI ? 1 : 0;
    const sx0 = Math.sin(x0);
    const cx0 = Math.cos(x0);
    const sx1 = Math.sin(x1);
    const cx1 = Math.cos(x1);
    return `M ${y0 * sx0} ${-y0 * cx0} A ${y0} ${y0} 0 ${largeArc} 1 ${y0 * sx1} ${-y0 * cx1} L ${y1 * sx1} ${-y1 * cx1} A ${y1} ${y1} 0 ${largeArc} 0 ${y1 * sx0} ${-y1 * cx0} Z`;
  }

  return (
    <div className="relative w-full flex items-center justify-center">
      <svg width={dim} height={dim} viewBox={`${-radius} ${-radius} ${dim} ${dim}`} className="bg-slate-950 rounded-full border border-slate-800">
        {arcs.map((node, i) => {
          const fill = hashColor(node.data.packageName || node.data.name);
          const isHovered = hovered === node;
          return (
            <path
              key={i}
              d={arcPath(node)}
              fill={fill}
              fillOpacity={isHovered ? 0.95 : 0.65}
              stroke="rgba(15,23,42,0.8)"
              strokeWidth={0.8}
              style={{ cursor: node.data.moduleId ? 'pointer' : 'default', transition: 'all 0.15s ease' }}
              onMouseEnter={() => setHovered(node)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => node.data.moduleId && onSelectModule?.(node.data.moduleId)}
            />
          );
        })}
        <circle r={18} fill="#0f172a" />
        <text textAnchor="middle" dy="0.35em" fill="#22d3ee" fontSize={10} fontWeight={700}>
          {formatBytes(graph.bundleInfo[sizeType === 'size' ? 'totalSize' : sizeType === 'gzipSize' ? 'totalGzipSize' : 'totalBrotliSize'])}
        </text>
      </svg>
      {hovered && (
        <div className="absolute top-3 right-3 bg-slate-900/95 border border-slate-700 rounded-md p-3 text-xs shadow-xl min-w-[200px]">
          <div className="font-semibold text-cyan-300 mb-1 break-all">{hovered.data.path || hovered.data.name}</div>
          <div className="text-slate-300">
            体积: <span className="font-mono text-emerald-400">{formatBytes(hovered.value || 0)}</span>
          </div>
          <div className="text-slate-400 mt-1">
            占比: {((hovered.value / (graph.bundleInfo.totalSize || 1)) * 100).toFixed(1)}%
          </div>
        </div>
      )}
    </div>
  );
};
