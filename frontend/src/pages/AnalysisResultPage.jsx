import React from 'react';
import { useLocation, useNavigate, useParams, Link } from 'react-router-dom';
import ResultCard from '../components/ResultCard';
import { ORGANS } from '../config/organs';

export default function AnalysisResultPage() {
  const { organId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const currentOrganId = (organId || 'brain').toLowerCase();
  const organ = ORGANS[currentOrganId] || ORGANS['brain'];

  // Passed via router state in AnalysisPage
  const { result, previewUrl } = location.state || {};

  if (!result) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <div className="text-4xl">🔍</div>
        <h2 className="text-xl font-bold text-white">No Active Analysis Result</h2>
        <p className="text-slate-400 text-sm max-w-sm">
          Please upload a scan to run hybrid quantum-classical or deep CNN inference.
        </p>
        <button
          onClick={() => navigate(`/analysis/${currentOrganId}`)}
          className="btn-quantum text-sm py-2 px-5"
        >
          ← Start New Analysis
        </button>
      </div>
    );
  }

  const handleReset = () => {
    navigate(`/analysis/${currentOrganId}`);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-start pt-8 pb-20 px-4 sm:px-6">
      <div className="w-full max-w-2xl space-y-6">

        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
          <Link to="/dashboard" className="hover:text-slate-300 transition-colors">
            Dashboard
          </Link>
          <span>›</span>
          <Link to={`/analysis/${currentOrganId}`} className="hover:text-slate-300 transition-colors">
            {organ.name}
          </Link>
          <span>›</span>
          <span className="text-quantum-400 font-semibold">Diagnostic Output</span>
        </div>

        {/* Page Title & Modality Header */}
        <div className="flex items-center gap-4">
          <div
            className="text-3xl p-3 rounded-2xl bg-white/5 border border-white/10"
            style={{ boxShadow: `inset 0 0 15px ${organ.color}35` }}
          >
            {organ.icon}
          </div>
          <div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">
              {organ.name} Assessment
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-0.5">
              Modality: <span className="font-semibold text-white">{organ.modality}</span> · Pipeline:{' '}
              <span className="text-quantum-300 font-mono">{result.model || organ.architecture}</span>
            </p>
          </div>
        </div>

        {/* Main Result Card */}
        <ResultCard
          result={result}
          previewSrc={previewUrl}
          onReset={handleReset}
          organColor={organ.color}
          organId={currentOrganId}
          modality={organ.modality}
        />

      </div>
    </div>
  );
}
