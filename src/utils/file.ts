export async function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}

export async function readFileAsJSON(file: File): Promise<unknown> {
  const text = await readFileAsText(file);
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error('Invalid JSON file');
  }
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function getPackageInfoFromPath(path: string): { name?: string; version?: string } {
  const nmIndex = path.indexOf('node_modules/');
  if (nmIndex === -1) return {};
  const afterNM = path.substring(nmIndex + 'node_modules/'.length);
  const parts = afterNM.split('/');
  let packageName = parts[0];
  let idx = 1;
  if (packageName.startsWith('@') && parts.length > 1) {
    packageName = parts[0] + '/' + parts[1];
    idx = 2;
  }
  let version: string | undefined;
  const nextPart = parts[idx];
  if (nextPart && /^\d+\.\d+\.\d+/.test(nextPart)) {
    version = nextPart;
  }
  return { name: packageName, version };
}

export function isNodeModule(path: string): boolean {
  return path.includes('node_modules/');
}

export function getFileType(name: string): 'js' | 'css' | 'image' | 'font' | 'other' {
  const ext = name.split('.').pop()?.toLowerCase();
  if (['js', 'mjs', 'cjs', 'jsx', 'ts', 'tsx'].includes(ext || '')) return 'js';
  if (['css', 'scss', 'less', 'sass'].includes(ext || '')) return 'css';
  if (['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'ico'].includes(ext || '')) return 'image';
  if (['woff', 'woff2', 'ttf', 'otf', 'eot'].includes(ext || '')) return 'font';
  return 'other';
}
