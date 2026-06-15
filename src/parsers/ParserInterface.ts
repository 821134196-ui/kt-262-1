import type { ModuleGraph, BundlerType } from '../types';

/**
 * 新增打包器解析器适配接口说明
 *
 * 步骤：
 * 1. 在 src/parsers/ 目录下新建 XxxParser.ts 实现 BundlerParser 接口
 * 2. 在 src/parsers/index.ts 的 PARSER_REGISTRY 数组中注册该解析器实例
 * 3. 实现 detect() 方法：基于原始 stats 的特征字段判断是否属于该打包器格式
 * 4. 实现 parse() 方法：将原始 stats 转换为统一 ModuleGraph 中间表示
 */

export interface ParseOptions {
  computeGzip?: boolean;
  computeBrotli?: boolean;
}

/**
 * 所有打包器解析器必须实现此接口
 */
export interface BundlerParser {
  /** 解析器名称，如 "WebpackParser" */
  readonly name: string;

  /** 对应打包器类型标识 */
  readonly bundlerType: BundlerType;

  /**
   * 检测原始数据是否属于该打包器格式
   * @param rawData 已解析的 JSON 对象
   * @returns 是否匹配此解析器
   */
  detect(rawData: unknown): boolean;

  /**
   * 将原始 stats 解析为统一的 ModuleGraph 中间表示
   * @param rawData 已解析的 JSON 对象
   * @param options 解析选项
   * @returns 统一的 ModuleGraph
   */
  parse(rawData: unknown, options?: ParseOptions): ModuleGraph;
}

/**
 * 示例：新增一个打包器解析器
 *
 * // src/parsers/TurbopackParser.ts
 * import type { BundlerParser, ParseOptions } from './ParserInterface';
 * import type { ModuleGraph } from '../types';
 *
 * export class TurbopackParser implements BundlerParser {
 *   readonly name = 'TurbopackParser';
 *   readonly bundlerType = 'turbopack' as const;
 *
 *   detect(rawData: unknown): boolean {
 *     if (!rawData || typeof rawData !== 'object') return false;
 *     return 'turbopack_version' in (rawData as object);
 *   }
 *
 *   parse(rawData: unknown, options: ParseOptions = {}): ModuleGraph {
 *     // ... 解析逻辑，返回 ModuleGraph
 *     return { modules: {}, chunks: {}, assets: [], bundleInfo: { ... } };
 *   }
 * }
 *
 * // 然后在 src/parsers/index.ts 中注册：
 * // import { TurbopackParser } from './TurbopackParser';
 * // export const PARSER_REGISTRY: BundlerParser[] = [
 * //   ...,
 * //   new TurbopackParser(),
 * // ];
 */
