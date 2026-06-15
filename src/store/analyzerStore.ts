import { create } from 'zustand';
import type { ModuleGraph, DiagnosticItem, DiffResult, SizeType } from '../types';
import { runDiagnostics } from '../diagnostics';
import { computeDiff } from '../diff';
import { generateSampleData } from '../utils/sampleData';
import { parseStats } from '../parsers';

interface AnalyzerState {
  graph: ModuleGraph | null;
  baseGraph: ModuleGraph | null;
  diagnostics: DiagnosticItem[];
  diff: DiffResult | null;
  selectedModuleId: string | null;
  sizeType: SizeType;
  treemapView: 'chunk' | 'dir' | 'module';
  error: string | null;
  loading: boolean;
  loadGraph: (rawData: unknown, isBase?: boolean) => void;
  loadSample: (isBase?: boolean) => void;
  clearGraph: () => void;
  setSelectedModule: (id: string | null) => void;
  setSizeType: (t: SizeType) => void;
  setTreemapView: (v: 'chunk' | 'dir' | 'module') => void;
  setError: (e: string | null) => void;
}

function processGraph(g: ModuleGraph, isBase: boolean, set: any, get: any) {
  const diags = runDiagnostics(g);
  if (isBase) {
    set({ baseGraph: g, error: null });
    if (get().graph) {
      const d = computeDiff(get().graph!, g);
      set({ diff: d });
    }
  } else {
    set({ graph: g, diagnostics: diags, error: null });
    if (get().baseGraph) {
      const d = computeDiff(get().baseGraph!, g);
      set({ diff: d });
    }
  }
}

export const useAnalyzerStore = create<AnalyzerState>((set, get) => ({
  graph: null,
  baseGraph: null,
  diagnostics: [],
  diff: null,
  selectedModuleId: null,
  sizeType: 'size',
  treemapView: 'chunk',
  error: null,
  loading: false,
  loadGraph: (rawData: unknown, isBase = false) => {
    try {
      const g = parseStats(rawData);
      processGraph(g, isBase, set, get);
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },
  loadSample: (isBase = false) => {
    const g = generateSampleData();
    processGraph(g, isBase, set, get);
  },
  clearGraph: () => {
    set({ graph: null, baseGraph: null, diagnostics: [], diff: null, selectedModuleId: null });
  },
  setSelectedModule: (id) => set({ selectedModuleId: id }),
  setSizeType: (t) => set({ sizeType: t }),
  setTreemapView: (v) => set({ treemapView: v }),
  setError: (e) => set({ error: e }),
}));
