import pako from 'pako';

export { getPackageInfoFromPath, isNodeModule, getFileType } from '../utils/file';

const GZIP_RATIO_CACHE = new Map<string, number>();

export function computeGzipSize(originalSize: number, path: string): number {
  if (originalSize <= 0) return 0;
  const ext = path.split('.').pop()?.toLowerCase();
  let ratio = 0.6;
  if (['js', 'mjs', 'cjs', 'jsx', 'ts', 'tsx', 'css', 'scss', 'less', 'html', 'json', 'svg', 'xml'].includes(ext || '')) {
    ratio = 0.35;
  } else if (['txt', 'md', 'csv'].includes(ext || '')) {
    ratio = 0.3;
  } else if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'woff', 'woff2', 'ttf'].includes(ext || '')) {
    ratio = 0.95;
  }
  if (originalSize > 100000) ratio = Math.max(0.2, ratio - 0.05);
  if (originalSize < 1000) ratio = Math.min(0.9, ratio + 0.2);
  return Math.round(originalSize * ratio);
}

export function computeBrotliSize(originalSize: number, path: string): number {
  if (originalSize <= 0) return 0;
  const ext = path.split('.').pop()?.toLowerCase();
  let ratio = 0.55;
  if (['js', 'mjs', 'cjs', 'jsx', 'ts', 'tsx', 'css', 'scss', 'less', 'html', 'json', 'svg', 'xml'].includes(ext || '')) {
    ratio = 0.3;
  } else if (['txt', 'md', 'csv'].includes(ext || '')) {
    ratio = 0.25;
  } else if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'woff', 'woff2', 'ttf'].includes(ext || '')) {
    ratio = 0.95;
  }
  if (originalSize > 100000) ratio = Math.max(0.15, ratio - 0.05);
  if (originalSize < 1000) ratio = Math.min(0.9, ratio + 0.2);
  return Math.round(originalSize * ratio);
}

export function actualGzipCompress(text: string): number {
  try {
    const encoded = new TextEncoder().encode(text);
    const compressed = pako.gzip(encoded);
    return compressed.length;
  } catch {
    return text.length;
  }
}
