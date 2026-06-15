import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Upload,
  LayoutDashboard,
  Layers,
  Sun,
  GitBranch,
  Flame,
  AlertTriangle,
  GitCompare,
  Download,
  Package,
} from 'lucide-react';

const navItems = [
  { to: '/', label: '上传', icon: Upload, exact: true },
  { to: '/overview', label: '总览', icon: LayoutDashboard },
  { to: '/treemap', label: 'Treemap', icon: Layers },
  { to: '/sunburst', label: '旭日图', icon: Sun },
  { to: '/dependency', label: '依赖图', icon: GitBranch },
  { to: '/flamegraph', label: '火焰图', icon: Flame },
  { to: '/diagnostics', label: '诊断中心', icon: AlertTriangle },
  { to: '/diff', label: '构建 Diff', icon: GitCompare },
  { to: '/export', label: '报告导出', icon: Download },
];

export const Sidebar: React.FC = () => {
  return (
    <aside className="w-56 bg-slate-950/80 border-r border-slate-800 flex flex-col h-full">
      <div className="p-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-violet-500 flex items-center justify-center">
            <Package className="w-4.5 h-4.5 text-slate-950" />
          </div>
          <div>
            <div className="font-bold text-slate-100 text-sm tracking-tight">Bundle</div>
            <div className="text-[10px] text-cyan-400 uppercase tracking-widest">Analyzer</div>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-all ${
                  isActive
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
      <div className="p-3 border-t border-slate-800">
        <div className="text-[10px] text-slate-500 text-center">纯前端 · 离线分析 · 无后端依赖</div>
      </div>
    </aside>
  );
};
