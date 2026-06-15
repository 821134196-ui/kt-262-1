import type { DiffResult, RegressionAlert } from '../types';

export interface RegressionConfig {
  absoluteThreshold?: number;
  relativeThreshold?: number;
  absoluteGzipThreshold?: number;
  relativeGzipThreshold?: number;
}

const DEFAULT_CONFIG: RegressionConfig = {
  absoluteThreshold: 50 * 1024,
  relativeThreshold: 0.05,
  absoluteGzipThreshold: 20 * 1024,
  relativeGzipThreshold: 0.05,
};

export function checkRegression(
  diff: DiffResult,
  config: RegressionConfig = {},
): RegressionAlert[] {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  const alerts: RegressionAlert[] = [];

  if (cfg.absoluteThreshold !== undefined && diff.totalSizeDelta > cfg.absoluteThreshold) {
    alerts.push({
      threshold: cfg.absoluteThreshold,
      actualDelta: diff.totalSizeDelta,
      isRegression: true,
      message: `原始体积增长超过阈值 ${Math.round(cfg.absoluteThreshold / 1024)} KB，实际增长 ${Math.round(diff.totalSizeDelta / 1024)} KB`,
    });
  }
  if (cfg.relativeThreshold !== undefined && diff.totalBaseSize > 0) {
    const relative = diff.totalSizeDelta / diff.totalBaseSize;
    if (relative > cfg.relativeThreshold) {
      alerts.push({
        threshold: cfg.relativeThreshold,
        actualDelta: relative,
        isRegression: true,
        message: `原始体积相对增长超过阈值 ${(cfg.relativeThreshold * 100).toFixed(1)}%，实际增长 ${(relative * 100).toFixed(1)}%`,
      });
    }
  }
  if (cfg.absoluteGzipThreshold !== undefined && diff.totalGzipDelta > cfg.absoluteGzipThreshold) {
    alerts.push({
      threshold: cfg.absoluteGzipThreshold,
      actualDelta: diff.totalGzipDelta,
      isRegression: true,
      message: `Gzip 体积增长超过阈值 ${Math.round(cfg.absoluteGzipThreshold / 1024)} KB，实际增长 ${Math.round(diff.totalGzipDelta / 1024)} KB`,
    });
  }
  if (cfg.relativeGzipThreshold !== undefined && diff.totalBaseGzipSize > 0) {
    const relative = diff.totalGzipDelta / diff.totalBaseGzipSize;
    if (relative > cfg.relativeGzipThreshold) {
      alerts.push({
        threshold: cfg.relativeGzipThreshold,
        actualDelta: relative,
        isRegression: true,
        message: `Gzip 体积相对增长超过阈值 ${(cfg.relativeGzipThreshold * 100).toFixed(1)}%，实际增长 ${(relative * 100).toFixed(1)}%`,
      });
    }
  }
  if (alerts.length === 0) {
    alerts.push({
      threshold: 0,
      actualDelta: diff.totalSizeDelta,
      isRegression: false,
      message: diff.totalSizeDelta <= 0 ? '体积未发生回归，优化效果良好' : '体积变化在阈值范围内',
    });
  }
  return alerts;
}
