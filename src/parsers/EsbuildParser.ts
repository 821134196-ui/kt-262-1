import type { ModuleGraph, ModuleNode, ChunkNode, AssetNode } from '../types';
import type { BundlerParser, ParseOptions } from './types';
import { getPackageInfoFromPath, isNodeModule, getFileType, computeGzipSize, computeBrotliSize } from './utils';

interface EsbuildInput {
  bytes?: number;
  imports?: Array<{ path: string; external?: boolean; kind?: string }>;
  format?: string;
  with?: Record<string, string>;
}

interface EsbuildOutput {
  bytes?: number;
  entryPoint?: string;
  exports?: string[];
  imports?: Array<{ path: string; external?: boolean; kind?: string }>;
  inputs?: Record<string, EsbuildInput>;
}

interface EsbuildMetafile {
  inputs: Record<string, EsbuildInput>;
  outputs: Record<string, EsbuildOutput>;
}

export class EsbuildParser implements BundlerParser {
  readonly name = 'EsbuildParser';
  readonly bundlerType = 'esbuild' as const;

  detect(rawData: unknown): boolean {
    if (!rawData || typeof rawData !== 'object') return false;
    const data = rawData as Record<string, unknown>;
    return typeof data.inputs === 'object' && typeof data.outputs === 'object' && data.inputs !== null && data.outputs !== null;
  }

  parse(rawData: unknown, options: ParseOptions = {}): ModuleGraph {
    const mf = rawData as EsbuildMetafile;
    const modules: Record<string, ModuleNode> = {};
    const chunks: Record<string, ChunkNode> = {};
    const assets: AssetNode[] = [];
    const computeGzip = options.computeGzip ?? true;
    const computeBrotli = options.computeBrotli ?? false;

    Object.entries(mf.inputs).forEach(([path, input]) => {
      const size = input.bytes || 0;
      const pkgInfo = getPackageInfoFromPath(path);
      modules[path] = {
        id: path,
        path,
        size,
        gzipSize: computeGzip ? computeGzipSize(size, path) : size,
        brotliSize: computeBrotli ? computeBrotliSize(size, path) : size,
        chunks: [],
        packageName: pkgInfo.name,
        packageVersion: pkgInfo.version,
        isEntry: false,
        dependencies: (input.imports || []).filter((i) => !i.external).map((i) => i.path),
        importedBy: [],
      };
    });

    Object.entries(mf.outputs).forEach(([fileName, output]) => {
      const type = getFileType(fileName);
      if (type !== 'js') {
        assets.push({
          name: fileName,
          size: output.bytes || 0,
          type,
        });
        return;
      }
      const inputKeys = Object.keys(output.inputs || {});
      const chunkId = fileName;
      const chunkName = fileName.replace(/\.[^.]+$/, '');
      const entryPoint = output.entryPoint;

      inputKeys.forEach((k) => {
        if (modules[k]) {
          if (!modules[k].chunks.includes(chunkId)) {
            modules[k].chunks.push(chunkId);
          }
          if (k === entryPoint) {
            modules[k].isEntry = true;
          }
        }
      });

      const chunkSize = output.bytes || 0;
      chunks[chunkId] = {
        id: chunkId,
        name: chunkName,
        size: chunkSize,
        gzipSize: computeGzip ? computeGzipSize(chunkSize, fileName) : chunkSize,
        brotliSize: computeBrotli ? computeBrotliSize(chunkSize, fileName) : chunkSize,
        isInitial: !!entryPoint,
        isEntry: !!entryPoint,
        modules: inputKeys,
        files: [fileName],
      };
    });

    Object.values(modules).forEach((mod) => {
      mod.dependencies.forEach((depId) => {
        if (modules[depId] && !modules[depId].importedBy.includes(mod.id)) {
          modules[depId].importedBy.push(mod.id);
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
        bundler: 'esbuild',
        totalSize,
        totalGzipSize,
        totalBrotliSize,
        moduleCount: Object.keys(modules).length,
        chunkCount: Object.keys(chunks).length,
      },
    };
  }
}
