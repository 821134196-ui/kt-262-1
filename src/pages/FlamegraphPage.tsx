import React from 'react';
import { Flamegraph } from '../visualization/Flamegraph';

export const FlamegraphPage: React.FC = () => {
  return (
    <div className="p-6 h-full flex flex-col">
      <div className="mb-4 flex-shrink-0">
        <h2 className="text-lg font-semibold text-slate-100">火焰图（开发中）</h2>
        <p className="text-sm text-slate-400">按调用栈展示模块体积，横向宽度表示体积占比</p>
      </div>
      <div className="flex-1 min-h-0">
        <Flamegraph />
      </div>
    </div>
  );
};
