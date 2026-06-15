import type { ModuleGraph, BundlerType } from '../types';
import type { BundlerParser, ParseOptions } from './types';
import { WebpackParser } from './WebpackParser';
import { RollupParser, ViteParser } from './RollupParser';
import { EsbuildParser } from './EsbuildParser';

export type { BundlerParser, ParseOptions } from './types';

export const PARSER_REGISTRY: BundlerParser[] = [
  new ViteParser(),
  new WebpackParser(),
  new RollupParser(),
  new EsbuildParser(),
];

export function detectBundler(rawData: unknown): BundlerType | null {
  for (const parser of PARSER_REGISTRY) {
    if (parser.detect(rawData)) {
      return parser.bundlerType;
    }
  }
  return null;
}

export function parseStats(rawData: unknown, options: ParseOptions = {}): ModuleGraph {
  for (const parser of PARSER_REGISTRY) {
    if (parser.detect(rawData)) {
      return parser.parse(rawData, options);
    }
  }
  throw new Error('无法识别的打包器 stats 格式，请确认文件内容正确');
}

export function parseStatsByBundler(
  rawData: unknown,
  bundlerType: BundlerType,
  options: ParseOptions = {},
): ModuleGraph {
  const parser = PARSER_REGISTRY.find((p) => p.bundlerType === bundlerType);
  if (!parser) {
    throw new Error(`未找到 ${bundlerType} 的解析器`);
  }
  return parser.parse(rawData, options);
}
