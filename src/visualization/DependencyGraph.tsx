import React, { useMemo, useRef, useEffect, useState } from 'react';
import type { ModuleGraph, ModuleNode, SizeType } from '../types';
import { formatBytes } from '../utils/formatBytes';

interface DependencyGraphProps {
  graph: ModuleGraph;
  sizeType: SizeType;
  onSelectModule?: (moduleId: string) => void;
}

interface LayoutNode {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  module: ModuleNode;
  radius: number;
}

interface LayoutEdge {
  source: LayoutNode;
  target: LayoutNode;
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

export const DependencyGraph: React.FC<DependencyGraphProps> = ({ graph, sizeType, onSelectModule }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hovered, setHovered] = useState<LayoutNode | null>(null);
  const nodesRef = useRef<LayoutNode[]>([]);
  const edgesRef = useRef<LayoutEdge[]>([]);
  const [dim] = useState({ w: 1000, h: 650 });

  const { layoutNodes, layoutEdges } = useMemo(() => {
    const modulesArr = Object.values(graph.modules).slice(0, 100);
    const maxSize = Math.max(...modulesArr.map((m) => m[sizeType] || 1), 1);
    const idToNode = new Map<string, LayoutNode>();
    const lNodes: LayoutNode[] = modulesArr.map((m, i) => {
      const angle = (i / modulesArr.length) * 2 * Math.PI;
      const r = 180 + (i % 3) * 40;
      const node: LayoutNode = {
        id: m.id,
        x: dim.w / 2 + Math.cos(angle) * r,
        y: dim.h / 2 + Math.sin(angle) * r,
        vx: 0,
        vy: 0,
        module: m,
        radius: 4 + 18 * Math.sqrt((m[sizeType] || 0) / maxSize),
      };
      idToNode.set(m.id, node);
      return node;
    });
    const lEdges: LayoutEdge[] = [];
    modulesArr.forEach((m) => {
      const src = idToNode.get(m.id);
      if (!src) return;
      m.dependencies.forEach((depId) => {
        const tgt = idToNode.get(depId);
        if (tgt) lEdges.push({ source: src, target: tgt });
      });
    });
    return { layoutNodes: lNodes, layoutEdges: lEdges };
  }, [graph, sizeType, dim]);

  useEffect(() => {
    nodesRef.current = layoutNodes;
    edgesRef.current = layoutEdges;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    function step() {
      const nodes = nodesRef.current;
      const edges = edgesRef.current;
      const cx = dim.w / 2;
      const cy = dim.h / 2;
      for (let iter = 0; iter < 4; iter++) {
        for (let i = 0; i < nodes.length; i++) {
          const a = nodes[i];
          for (let j = i + 1; j < nodes.length; j++) {
            const b = nodes[j];
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            const force = 1800 / (dist * dist);
            a.vx += (dx / dist) * force;
            a.vy += (dy / dist) * force;
            b.vx -= (dx / dist) * force;
            b.vy -= (dy / dist) * force;
          }
          a.vx += (cx - a.x) * 0.004;
          a.vy += (cy - a.y) * 0.004;
        }
        edges.forEach((e) => {
          const dx = e.target.x - e.source.x;
          const dy = e.target.y - e.source.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = (dist - 90) * 0.01;
          e.source.vx += (dx / dist) * force;
          e.source.vy += (dy / dist) * force;
          e.target.vx -= (dx / dist) * force;
          e.target.vy -= (dy / dist) * force;
        });
        nodes.forEach((n) => {
          n.vx *= 0.85;
          n.vy *= 0.85;
          n.x += n.vx;
          n.y += n.vy;
          n.x = Math.max(30, Math.min(dim.w - 30, n.x));
          n.y = Math.max(30, Math.min(dim.h - 30, n.y));
        });
      }

      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, dim.w, dim.h);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      ctx.lineWidth = 1;
      edges.forEach((e) => {
        ctx.beginPath();
        ctx.moveTo(e.source.x, e.source.y);
        ctx.lineTo(e.target.x, e.target.y);
        ctx.stroke();
      });
      nodes.forEach((n) => {
        const fill = hashColor(n.module.packageName || n.module.path.split('/')[0] || 'biz');
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        ctx.fillStyle = fill + 'aa';
        ctx.fill();
        ctx.strokeStyle = fill;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
      raf = requestAnimationFrame(step);
    }
    step();
    return () => cancelAnimationFrame(raf);
  }, [layoutNodes, layoutEdges, dim]);

  function handleMouseMove(e: React.MouseEvent) {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const found = nodesRef.current.find((n) => {
      const dx = n.x - x;
      const dy = n.y - y;
      return Math.sqrt(dx * dx + dy * dy) < n.radius + 4;
    });
    setHovered(found || null);
  }

  function handleClick(e: React.MouseEvent) {
    if (!hovered || !onSelectModule) return;
    onSelectModule(hovered.id);
  }

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={dim.w}
        height={dim.h}
        className="rounded-lg border border-slate-800 cursor-pointer"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHovered(null)}
        onClick={handleClick}
      />
      {hovered && (
        <div className="absolute top-3 right-3 bg-slate-900/95 border border-slate-700 rounded-md p-3 text-xs shadow-xl min-w-[220px]">
          <div className="font-semibold text-cyan-300 mb-1 break-all">{hovered.module.path}</div>
          <div className="text-slate-300">
            体积: <span className="font-mono text-emerald-400">{formatBytes(hovered.module[sizeType] || 0)}</span>
          </div>
          {hovered.module.packageName && (
            <div className="text-slate-400 mt-1">包: {hovered.module.packageName}@{hovered.module.packageVersion || 'latest'}</div>
          )}
          <div className="text-slate-400">依赖: {hovered.module.dependencies.length} · 被引用: {hovered.module.importedBy.length}</div>
          <div className="text-slate-500 mt-1 text-[10px]">点击查看详情</div>
        </div>
      )}
      <div className="absolute bottom-3 left-3 text-[10px] text-slate-500">节点大小映射体积 · 颜色映射包名 · 最多显示前100个模块</div>
    </div>
  );
};
