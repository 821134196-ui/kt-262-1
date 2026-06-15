import type { ModuleGraph, ModuleNode, ChunkNode, AssetNode, BundlerType } from '../types';
import type { BundlerParser, ParseOptions } from './types';
import { getPackageInfoFromPath, isNodeModule, getFileType, computeGzipSize, computeBrotliSize } from './utils';

interface RollupOutput {
  [fileName: string]: {
    bytes?: number;
    code?: string;
    imports?: string[];
    exports?: string[];
    facadeModuleId?: string | null;
    isDynamicEntry?: boolean;
    isEntry?: boolean;
    isImplicitEntry?: boolean;
    moduleIds?: string[];
    modules?: {
      [moduleId: string]: {
        bytes?: number;
        originalLength?: number;
        renderedLength?: number;
        code?: string | null;
      };
    };
    type?: 'chunk' | 'asset';
    name?: string;
  };
}

interface RollupMetafile {
  outputs: RollupOutput;
}

export class RollupParser implements BundlerParser {
  readonly name: string = 'RollupParser';
  readonly bundlerType: BundlerType = 'rollup';

  detect(rawData: unknown): boolean {
    if (!rawData || typeof rawData !== 'object') return false;
    const data = rawData as Record<string, unknown>;
    if (typeof data.outputs === 'object' && data.outputs !== null) {
      return true;
    }
    return false;
  }

  parse(rawData: unknown, options: ParseOptions = {}): ModuleGraph {
    const mf = rawData as RollupMetafile;
    const modules: Record<string, ModuleNode> = {};
    const chunks: Record<string, ChunkNode> = {};
    const assets: AssetNode[] = [];
    const computeGzip = options.computeGzip ?? true;
    const computeBrotli = options.computeBrotli ?? false;
    const moduleToChunks = new Map<string, string[]>();

    Object.entries(mf.outputs).forEach(([fileName, output]) => {
      if (output.type === 'asset') {
        assets.push({
          name: fileName,
          size: output.bytes || 0,
          type: getFileType(fileName),
        });
        return;
      }
      const chunkId = fileName;
      const chunkName = output.name || fileName.replace(/\.[^.]+$/, '');
      const moduleIds = output.moduleIds || Object.keys(output.modules || {});
      const chunkModuleIds: string[] = [];

      moduleIds.forEach((modId) => {
        const modInfo = output.modules?.[modId];
        const size = modInfo
          ? modInfo.renderedLength ?? modInfo.originalLength ?? modInfo.bytes ?? 0
          : 0;
        const pkgInfo = getPackageInfoFromPath(modId);
        if (!modules[modId]) {
          modules[modId] = {
            id: modId,
            path: modId,
            size,
            gzipSize: computeGzip ? computeGzipSize(size, modId) : size,
            brotliSize: computeBrotli ? computeBrotliSize(size, modId) : size,
            chunks: [],
            packageName: pkgInfo.name,
            packageVersion: pkgInfo.version,
            isEntry: false,
            dependencies: [],
            importedBy: [],
          };
        } else {
          if (size > modules[modId].size) {
            modules[modId].size = size;
            modules[modId].gzipSize = computeGzip ? computeGzipSize(size, modId) : size;
            modules[modId].brotliSize = computeBrotli ? computeBrotliSize(size, modId) : size;
          }
        }
        chunkModuleIds.push(modId);
        const existing = moduleToChunks.get(modId) || [];
        if (!existing.includes(chunkId)) existing.push(chunkId);
        moduleToChunks.set(modId, existing);
      });

      const imports = output.imports || [];
      let chunkSize = output.bytes || 0;
      if (chunkSize === 0) {
        chunkModuleIds.forEach((mid) => {
          if (modules[mid]) chunkSize += modules[mid].size;
        });
      }
      chunks[chunkId] = {
        id: chunkId,
        name: chunkName,
        size: chunkSize,
        gzipSize: computeGzip ? computeGzipSize(chunkSize, fileName) : chunkSize,
        brotliSize: computeBrotli ? computeBrotliSize(chunkSize, fileName) : chunkSize,
        isInitial: !!output.isEntry && !output.isDynamicEntry,
        isEntry: !!output.isEntry,
        modules: chunkModuleIds,
        files: [fileName],
      };
    });

    moduleToChunks.forEach((chunkIds, modId) => {
      if (modules[modId]) {
        modules[modId].chunks = chunkIds;
      }
    });

    Object.entries(mf.outputs).forEach(([fileName, output]) => {
      if (output.type === 'asset') return;
      const entryId = output.facadeModuleId;
      if (entryId && modules[entryId]) {
        modules[entryId].isEntry = true;
        if (output.isEntry) {
          chunks[fileName]?.modules.forEach((mid) => {
            if (modules[mid]) modules[mid].isEntry = true;
          });
        }
      }
      const moduleIds = output.moduleIds || Object.keys(output.modules || {});
      moduleIds.forEach((modId) => {
        if (output.imports) {
          output.imports.forEach((dep) => {
            if (modules[dep] && !modules[modId]?.dependencies.includes(dep)) {
              modules[modId]?.dependencies.push(dep);
            }
            if (modules[dep] && !modules[dep].importedBy.includes(modId)) {
              modules[dep].importedBy.push(modId);
            }
          });
        }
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
        bundler: 'rollup',
        totalSize,
        totalGzipSize,
        totalBrotliSize,
        moduleCount: Object.keys(modules).length,
        chunkCount: Object.keys(chunks).length,
      },
    };
  }
}

export class ViteParser extends RollupParser {
  readonly name: string = 'ViteParser';
  readonly bundlerType: BundlerType = 'vite';

  detect(rawData: unknown): boolean {
    if (!super.detect(rawData)) return false;
    const mf = rawData as RollupMetafile;
    const keys = Object.keys(mf.outputs || {});
    return keys.some(
      (k) => k.includes('assets/') || k.includes('.css') || mf.outputs[k]?.name?.includes('vite'),
    );
  }

  parse(rawData: unknown, options: ParseOptions = {}): ModuleGraph {
    const result = super.parse(rawData, options);
    result.bundleInfo.bundler = 'vite';
    return result;
  }
}
