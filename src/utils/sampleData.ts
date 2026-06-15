import type { ModuleGraph, ModuleNode, ChunkNode } from '../types';
import { computeGzipSize, computeBrotliSize } from '../parsers/utils';

const DEPS = [
  { name: 'react', version: '18.3.1', size: 85000 },
  { name: 'react-dom', version: '18.3.1', size: 135000 },
  { name: 'react-router-dom', version: '6.26.0', size: 45000 },
  { name: 'zustand', version: '5.0.3', size: 12000 },
  { name: 'lodash', version: '4.17.21', size: 95000 },
  { name: 'lodash-es', version: '4.17.21', size: 90000 },
  { name: 'dayjs', version: '1.11.13', size: 18000 },
  { name: 'moment', version: '2.30.1', size: 305000 },
  { name: 'axios', version: '1.7.7', size: 38000 },
  { name: '@ant-design/icons', version: '5.5.1', size: 620000 },
  { name: 'antd', version: '5.21.0', size: 1200000 },
  { name: 'd3-hierarchy', version: '3.1.2', size: 45000 },
  { name: 'pako', version: '2.1.0', size: 55000 },
  { name: 'lucide-react', version: '0.468.0', size: 280000 },
  { name: 'clsx', version: '2.1.1', size: 3200 },
  { name: 'tailwind-merge', version: '3.0.2', size: 38000 },
];

const BUSINESS_FILES = [
  { path: 'src/App.tsx', size: 4200 },
  { path: 'src/main.tsx', size: 800 },
  { path: 'src/pages/Home.tsx', size: 6500 },
  { path: 'src/pages/Dashboard.tsx', size: 12000 },
  { path: 'src/pages/Profile.tsx', size: 5800 },
  { path: 'src/pages/Settings.tsx', size: 3400 },
  { path: 'src/components/Button.tsx', size: 2100 },
  { path: 'src/components/Card.tsx', size: 3500 },
  { path: 'src/components/Header.tsx', size: 2800 },
  { path: 'src/components/Sidebar.tsx', size: 4100 },
  { path: 'src/components/Modal.tsx', size: 5600 },
  { path: 'src/hooks/useAuth.ts', size: 1500 },
  { path: 'src/hooks/useTheme.ts', size: 900 },
  { path: 'src/utils/request.ts', size: 2200 },
  { path: 'src/utils/format.ts', size: 1800 },
  { path: 'src/store/user.ts', size: 3100 },
  { path: 'src/store/app.ts', size: 2400 },
  { path: 'src/api/user.ts', size: 1600 },
  { path: 'src/api/order.ts', size: 2300 },
  { path: 'src/types/index.ts', size: 800 },
];

function makeNodeModulesPath(pkg: typeof DEPS[0], file: string): string {
  return `node_modules/${pkg.name}/${file}`;
}

export function generateSampleData(): ModuleGraph {
  const modules: Record<string, ModuleNode> = {};
  const chunks: Record<string, ChunkNode> = {};
  let idx = 0;

  const mainChunkModules: string[] = [];
  const asyncChunkModules: string[] = [];
  const vendorChunkModules: string[] = [];

  BUSINESS_FILES.forEach((f, i) => {
    const id = `m${idx++}`;
    const gz = computeGzipSize(f.size, f.path);
    const br = computeBrotliSize(f.size, f.path);
    modules[id] = {
      id,
      path: f.path,
      size: f.size,
      gzipSize: gz,
      brotliSize: br,
      chunks: i < 10 ? ['main'] : ['main'],
      isEntry: f.path === 'src/main.tsx' || f.path === 'src/App.tsx',
      dependencies: [],
      importedBy: [],
    };
    mainChunkModules.push(id);
  });

  DEPS.slice(0, 8).forEach((pkg) => {
    const file = makeNodeModulesPath(pkg, 'index.js');
    const id = `m${idx++}`;
    const gz = computeGzipSize(pkg.size, file);
    const br = computeBrotliSize(pkg.size, file);
    modules[id] = {
      id,
      path: file,
      size: pkg.size,
      gzipSize: gz,
      brotliSize: br,
      chunks: ['vendors'],
      packageName: pkg.name,
      packageVersion: pkg.version,
      isEntry: false,
      dependencies: [],
      importedBy: [],
    };
    vendorChunkModules.push(id);
  });

  DEPS.slice(8, 12).forEach((pkg) => {
    const file = makeNodeModulesPath(pkg, 'lib/index.js');
    const id = `m${idx++}`;
    const gz = computeGzipSize(pkg.size, file);
    const br = computeBrotliSize(pkg.size, file);
    modules[id] = {
      id,
      path: file,
      size: pkg.size,
      gzipSize: gz,
      brotliSize: br,
      chunks: ['vendors'],
      packageName: pkg.name,
      packageVersion: pkg.version,
      isEntry: false,
      dependencies: [],
      importedBy: [],
    };
    vendorChunkModules.push(id);
  });

  DEPS.slice(12).forEach((pkg) => {
    const file = makeNodeModulesPath(pkg, 'dist/index.js');
    const id = `m${idx++}`;
    const gz = computeGzipSize(pkg.size, file);
    const br = computeBrotliSize(pkg.size, file);
    modules[id] = {
      id,
      path: file,
      size: pkg.size,
      gzipSize: gz,
      brotliSize: br,
      chunks: ['async-chart'],
      packageName: pkg.name,
      packageVersion: pkg.version,
      isEntry: false,
      dependencies: [],
      importedBy: [],
    };
    asyncChunkModules.push(id);
  });

  const dupId = `m${idx++}`;
  const dupPkg = DEPS[4];
  const dupPath = `node_modules/sub-package/node_modules/${dupPkg.name}/index.js`;
  const dupGz = computeGzipSize(dupPkg.size, dupPath);
  const dupBr = computeBrotliSize(dupPkg.size, dupPath);
  modules[dupId] = {
    id: dupId,
    path: dupPath,
    size: dupPkg.size,
    gzipSize: dupGz,
    brotliSize: dupBr,
    chunks: ['vendors'],
    packageName: dupPkg.name,
    packageVersion: '4.17.15',
    isEntry: false,
    dependencies: [],
    importedBy: [],
  };
  vendorChunkModules.push(dupId);

  const allModules = [...mainChunkModules, ...vendorChunkModules, ...asyncChunkModules];
  for (let i = 1; i < allModules.length; i++) {
    const parent = allModules[Math.floor(Math.random() * Math.min(3, i))];
    const child = allModules[i];
    if (!modules[parent].dependencies.includes(child)) {
      modules[parent].dependencies.push(child);
    }
    if (!modules[child].importedBy.includes(parent)) {
      modules[child].importedBy.push(parent);
    }
  }

  function buildChunk(id: string, name: string, isInitial: boolean, isEntry: boolean, moduleIds: string[]): ChunkNode {
    let size = 0;
    let gz = 0;
    let br = 0;
    moduleIds.forEach((m) => {
      size += modules[m].size;
      gz += modules[m].gzipSize;
      br += modules[m].brotliSize;
    });
    return {
      id,
      name,
      size,
      gzipSize: gz,
      brotliSize: br,
      isInitial,
      isEntry,
      modules: moduleIds,
      files: [`${name}.js`],
    };
  }

  chunks['main'] = buildChunk('main', 'main', true, true, mainChunkModules);
  chunks['vendors'] = buildChunk('vendors', 'vendors', true, false, vendorChunkModules);
  chunks['async-chart'] = buildChunk('async-chart', 'async-chart', false, false, asyncChunkModules);

  let totalSize = 0;
  let totalGz = 0;
  let totalBr = 0;
  Object.values(modules).forEach((m) => {
    totalSize += m.size;
    totalGz += m.gzipSize;
    totalBr += m.brotliSize;
  });

  return {
    modules,
    chunks,
    assets: [
      { name: 'index.html', size: 1200, type: 'other' },
      { name: 'assets/logo.svg', size: 3500, type: 'image' },
      { name: 'assets/main.css', size: 42000, type: 'css' },
    ],
    bundleInfo: {
      bundler: 'vite',
      totalSize,
      totalGzipSize: totalGz,
      totalBrotliSize: totalBr,
      moduleCount: Object.keys(modules).length,
      chunkCount: Object.keys(chunks).length,
    },
  };
}
