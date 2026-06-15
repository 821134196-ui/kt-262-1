import type { ModuleGraph, ModuleNode, ChunkNode } from '../types';
import { isNodeModule } from '../utils/file';

export interface ClassificationResult {
  initialChunks: ChunkNode[];
  asyncChunks: ChunkNode[];
  initialSize: number;
  asyncSize: number;
  initialGzipSize: number;
  asyncGzipSize: number;
  initialBrotliSize: number;
  asyncBrotliSize: number;
  nodeModulesSize: number;
  businessCodeSize: number;
  nodeModulesGzipSize: number;
  businessCodeGzipSize: number;
  nodeModulesBrotliSize: number;
  businessCodeBrotliSize: number;
  nodeModuleCount: number;
  businessModuleCount: number;
}

export function classifyGraph(graph: ModuleGraph): ClassificationResult {
  const initialChunks: ChunkNode[] = [];
  const asyncChunks: ChunkNode[] = [];

  let initialSize = 0;
  let initialGzip = 0;
  let initialBrotli = 0;
  let asyncSize = 0;
  let asyncGzip = 0;
  let asyncBrotli = 0;

  Object.values(graph.chunks).forEach((c) => {
    if (c.isInitial) {
      initialChunks.push(c);
      initialSize += c.size;
      initialGzip += c.gzipSize;
      initialBrotli += c.brotliSize;
    } else {
      asyncChunks.push(c);
      asyncSize += c.size;
      asyncGzip += c.gzipSize;
      asyncBrotli += c.brotliSize;
    }
  });

  let nmSize = 0;
  let nmGzip = 0;
  let nmBrotli = 0;
  let bizSize = 0;
  let bizGzip = 0;
  let bizBrotli = 0;
  let nmCount = 0;
  let bizCount = 0;

  Object.values(graph.modules).forEach((m) => {
    if (isNodeModule(m.path)) {
      nmSize += m.size;
      nmGzip += m.gzipSize;
      nmBrotli += m.brotliSize;
      nmCount++;
    } else {
      bizSize += m.size;
      bizGzip += m.gzipSize;
      bizBrotli += m.brotliSize;
      bizCount++;
    }
  });

  return {
    initialChunks,
    asyncChunks,
    initialSize,
    asyncSize,
    initialGzipSize: initialGzip,
    asyncGzipSize: asyncGzip,
    initialBrotliSize: initialBrotli,
    asyncBrotliSize: asyncBrotli,
    nodeModulesSize: nmSize,
    businessCodeSize: bizSize,
    nodeModulesGzipSize: nmGzip,
    businessCodeGzipSize: bizGzip,
    nodeModulesBrotliSize: nmBrotli,
    businessCodeBrotliSize: bizBrotli,
    nodeModuleCount: nmCount,
    businessModuleCount: bizCount,
  };
}
