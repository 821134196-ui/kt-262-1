import React from 'react';
import { Flame, Construction } from 'lucide-react';

export const Flamegraph: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full py-20">
      <div className="relative">
        <Flame className="w-24 h-24 text-orange-500 opacity-20" />
        <Construction className="w-10 h-10 text-cyan-400 absolute -bottom-2 -right-2 bg-slate-950 rounded-full p-1.5 border border-slate-700" />
      </div>
      <h3 className="mt-6 text-xl font-semibold text-slate-200">火焰图</h3>
      <p className="mt-2 text-slate-400 text-sm text-center max-w-md">
        火焰图功能正在开发中，敬请期待。<br />
        将支持按调用栈维度展示体积分布，帮助定位深层嵌套依赖。
      </p>
      <div className="mt-6 flex gap-3">
        {['#fef08a', '#fbbf24', '#f97316', '#ef4444', '#dc2626'].map((c, i) => (
          <div
            key={i}
            className="rounded"
            style={{
              width: 80 + i * 20,
              height: 22,
              background: c,
              opacity: 0.5,
            }}
          />
        ))}
      </div>
      <div className="mt-1 flex gap-3">
        {['#fde68a', '#fbbf24', '#f97316', '#ef4444'].map((c, i) => (
          <div
            key={i}
            className="rounded"
            style={{
              width: 70 + i * 18,
              height: 18,
              background: c,
              opacity: 0.5,
            }}
          />
        ))}
      </div>
    </div>
  );
};
