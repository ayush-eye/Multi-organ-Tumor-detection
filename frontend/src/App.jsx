import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from './components/Navbar';
import DashboardPage from './pages/DashboardPage';
import AnalysisPage from './pages/AnalysisPage';
import AnalysisResultPage from './pages/AnalysisResultPage';
import HistoryPage from './pages/HistoryPage';
import ModelsPage from './pages/ModelsPage';
import AboutPage from './pages/AboutPage';
import LoginPage from './pages/LoginPage';

function App() {
  const location = useLocation();

  // Reset scroll on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-void-950 flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          {/* Multi-Organ Production Routes */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/analysis" element={<AnalysisPage />} />
          <Route path="/analysis/:organId" element={<AnalysisPage />} />
          <Route path="/analysis/:organId/result" element={<AnalysisResultPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/models" element={<ModelsPage />} />
          <Route path="/about" element={<AboutPage />} />

          {/* Fallback Redirects */}
          <Route path="/upload" element={<Navigate to="/analysis/brain" replace />} />
          <Route path="/result" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="border-t border-quantum-500/10 py-6 text-center text-xs text-slate-600">
        <span className="font-display">
          ⚛️ HQ2CL &nbsp;·&nbsp; Hybrid Quantum-Classical Multi-Organ Tumor Detection &nbsp;·&nbsp;
          Powered by PyTorch &amp; PennyLane &amp; TensorFlow
        </span>
      </footer>
    </div>
  );
}

export default App;
