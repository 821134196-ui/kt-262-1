import { duplicateDepsRule } from './duplicateDeps';
import { largeDepsRule } from './largeDeps';
import { noTreeShakingRule } from './noTreeShaking';
import { barrelImportRule } from './barrelImport';
import type { DiagnosticRule } from '../types';

export const DIAGNOSTIC_RULES: DiagnosticRule[] = [
  duplicateDepsRule,
  largeDepsRule,
  noTreeShakingRule,
  barrelImportRule,
];

export * from './duplicateDeps';
export * from './largeDeps';
export * from './noTreeShaking';
export * from './barrelImport';
