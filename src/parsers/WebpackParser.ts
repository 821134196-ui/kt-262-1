import type { ModuleGraph, ModuleNode, ChunkNode, AssetNode } from '../types';
import type { BundlerParser, ParseOptions } from './types';
import { getPackageInfoFromPath, isNodeModule, getFileType, computeGzipSize, computeBrotliSize } from './utils';

interface WebpackStats {
  assets?: Array<{ name: string; size: number }>;
  chunks?: Array<{
    id: string | number;
    names?: string[];
    files?: string[];
    initial?: boolean;
    entry?: boolean;
    size?: number;
    modules?: Array<WebpackModule>;
  }>;
  modules?: Array<WebpackModule>;
}

interface WebpackModule {
  id?: string | number;
  identifier?: string;
  name?: string;
  size?: number;
  chunks?: Array<string | number>;
  reasons?: Array<{ moduleName?: string; moduleIdentifier?: string }>;
  modules?: Array<WebpackModule>;
}

export class WebpackParser implements BundlerParser {
  readonly name = 'WebpackParser';
  readonly bundlerType = 'webpack' as const;

  detect(rawData: unknown): boolean {
    if (!rawData || typeof rawData !== 'object') return false;
    const data = rawData as Record<string, unknown>;
    const hasAssets = Array.isArray(data.assets);
    const hasChunks = Array.isArray(data.chunks);
    const hasModules = Array.isArray(data.modules);
    const webpackVersion = typeof data.version === 'string';
    return (hasChunks && hasModules) || (hasAssets && hasChunks) || webpackVersion;
  }

  parse(rawData: unknown, options: ParseOptions = {}): ModuleGraph {
    const data = rawData as WebpackStats;
    const modules: Record<string, ModuleNode> = {};
    const chunks: Record<string, ChunkNode> = {};
    const assets: AssetNode[] = [];
    const computeGzip = options.computeGzip ?? true;
    const computeBrotli = options.computeBrotli ?? false;

    const moduleIdMap = new Map<string, string>();

    const wpModules = data.modules || [];
    const allWpModules: WebpackModule[] = [];
    const collectModules = (list: WebpackModule[]) => {
      list.forEach((m) => {
        allWpModules.push(m);
        if (m.modules) collectModules(m.modules);
      });
    };
    collectModules(wpModules);
    if (data.chunks) {
      data.chunks.forEach((c) => {
        if (c.modules) collectModules(c.modules);
      });
    }

    allWpModules.forEach((wpMod, idx) => {
      const rawId = wpMod.id ?? wpMod.identifier ?? idx;
      const id = String(rawId);
      const path = wpMod.name || id;
      const size = Math.max(0, wpMod.size ?? 0);
      const pkgInfo = getPackageInfoFromPath(path);
      moduleIdMap.set(wpMod.identifier || path, id);
      modules[id] = {
        id,
        path,
        size,
        gzipSize: computeGzip ? computeGzipSize(size, path) : size,
        brotliSize: computeBrotli ? computeBrotliSize(size, path) : size,
        chunks: (wpMod.chunks || []).map(String),
        packageName: pkgInfo.name,
        packageVersion: pkgInfo.version,
        isEntry: false,
        dependencies: [],
        importedBy: [],
      };
    });

    allWpModules.forEach((wpMod) => {
      const modId = moduleIdMap.get(wpMod.identifier || (wpMod.name || ''));
      if (!modId || !modules[modId]) return;
      (wpMod.reasons || []).forEach((r) => {
        const parentId = moduleIdMap.get(r.moduleIdentifier || (r.moduleName || ''));
        if (parentId && modules[parentId]) {
          if (!modules[parentId].dependencies.includes(modId)) {
            modules[parentId].dependencies.push(modId);
          }
          if (!modules[modId].importedBy.includes(parentId)) {
            modules[modId].importedBy.push(parentId);
          }
        }
      });
    });

    (data.chunks || []).forEach((wpChunk) => {
      const id = String(wpChunk.id);
      const name = (wpChunk.names && wpChunk.names[0]) || id;
      const chunkModules: string[] = [];
      collectChunkModules(wpChunk.modules || [], chunkModules, moduleIdMap);
      allWpModules.forEach((m) => {
        const mid = moduleIdMap.get(m.identifier || (m.name || ''));
        if (mid && (m.chunks || []).map(String).includes(id) && !chunkModules.includes(mid)) {
          chunkModules.push(mid);
        }
      });
      let size = 0;
      chunkModules.forEach((mid) => {
        if (modules[mid]) size += modules[mid].size;
      });
      if (wpChunk.size) size = wpChunk.size;
      chunks[id] = {
        id,
        name,
        size,
        gzipSize: computeGzip ? computeGzipSize(size, name + '.js') : size,
        brotliSize: computeBrotli ? computeBrotliSize(size, name + '.js') : size,
        isInitial: !!wpChunk.initial,
        isEntry: !!wpChunk.entry,
        modules: chunkModules,
        files: wpChunk.files || [],
      };
      chunkModules.forEach((mid) => {
        if (modules[mid] && !modules[mid].chunks.includes(id)) {
          modules[mid].chunks.push(id);
        }
        if (wpChunk.entry) {
          modules[mid].isEntry = true;
        }
      });
    });

    (data.assets || []).forEach((a) => {
      assets.push({
        name: a.name,
        size: a.size,
        type: getFileType(a.name),
      });
    });

    let totalSize = 0;
    let totalGzipSize = 0;
    let totalBrotliSize = 0;
    Object.values(modules).forEach((m) => {
      totalSize += m.size;
      totalGzipSize += m.gzipSize;
      totalBrotliSize += m.brotliSize;
    });

    return {
      modules,
      chunks,
      assets,
      bundleInfo: {
        bundler: 'webpack',
        totalSize,
        totalGzipSize,
        totalBrotliSize,
        moduleCount: Object.keys(modules).length,
        chunkCount: Object.keys(chunks).length,
      },
    };
  }
}

function collectChunkModules(
  list: WebpackModule[],
  result: string[],
  idMap: Map<string, string>,
): void {
  list.forEach((m) => {
    const mid = idMap.get(m.identifier || (m.name || ''));
    if (mid && !result.includes(mid)) result.push(mid);
    if (m.modules) collectChunkModules(m.modules, result, idMap);
  });
}
