import type { ModuleGraph, BundlerType } from '../types';

export interface ParseOptions {
  computeGzip?: boolean;
  computeBrotli?: boolean;
}

export interface BundlerParser {
  readonly name: string;
  readonly bundlerType: BundlerType;
  detect(rawData: unknown): boolean;
  parse(rawData: unknown, options?: ParseOptions): ModuleGraph;
}
