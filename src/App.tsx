import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { UploadPage } from './pages/UploadPage';
import { OverviewPage } from './pages/OverviewPage';
import { TreemapPage } from './pages/TreemapPage';
import { SunburstPage } from './pages/SunburstPage';
import { DependencyPage } from './pages/DependencyPage';
import { FlamegraphPage } from './pages/FlamegraphPage';
import { DiagnosticsPage } from './pages/DiagnosticsPage';
import { DiffPage } from './pages/DiffPage';
import { ExportPage } from './pages/ExportPage';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<UploadPage />} />
          <Route path="/overview" element={<OverviewPage />} />
          <Route path="/treemap" element={<TreemapPage />} />
          <Route path="/sunburst" element={<SunburstPage />} />
          <Route path="/dependency" element={<DependencyPage />} />
          <Route path="/flamegraph" element={<FlamegraphPage />} />
          <Route path="/diagnostics" element={<DiagnosticsPage />} />
          <Route path="/diff" element={<DiffPage />} />
          <Route path="/export" element={<ExportPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}
