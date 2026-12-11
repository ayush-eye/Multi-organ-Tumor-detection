import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { toast } from 'react-hot-toast';
import { ORGANS } from '../config/organs';
import UploadZone from '../components/UploadZone';
import OrganSelector from '../components/OrganSelector';
import LoadingAnimation from '../components/LoadingAnimation';

const AnalysisPage = () => {
  const { organId } = useParams();
  const navigate = useNavigate();
  const [selectedOrgan, setSelectedOrgan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [modelStatus, setModelStatus] = useState(null);
  const [missingModelNotice, setMissingModelNotice] = useState(null);

  useEffect(() => {
    // Check backend status for this organ
    api.get('/api/status')
      .then((res) => {
        if (res.data?.models) {
          setModelStatus(res.data.models);
        }
      })
      .catch((err) => console.warn('Could not fetch /api/status:', err));
  }, []);

  useEffect(() => {
    if (organId && ORGANS[organId.toLowerCase()]) {
      const local = ORGANS[organId.toLowerCase()];
      const backend = modelStatus?.[organId.toLowerCase()];
      setSelectedOrgan(
        backend
          ? {
              ...local,
              name: backend.display_name || local.name,
              classes: backend.classes?.length ? backend.classes : local.classes,
              architecture: backend.architecture || local.architecture,
              modelPathHint: backend.model_path_hint || local.modelPathHint,
              framework: backend.framework || local.framework,
            }
          : local
      );
      setMissingModelNotice(null);
    } else if (organId) {
      toast.error('Invalid organ selected');
      navigate('/analysis');
    }
  }, [organId, navigate, modelStatus]);

  const handleOrganSelect = (organ) => {
    navigate(`/analysis/${organ.id}`);
  };

  const handleAnalyze = async (selectedFile) => {
    if (!selectedOrgan) {
      toast.error('Please select an organ first');
      return;
    }

    setLoading(true);
    setMissingModelNotice(null);

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('organ', selectedOrgan.id);

    try {
      const response = await api.post('/api/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120000,
      });

      // History + scan image are persisted server-side (MongoDB + GridFS)
      // by /api/analyze and scoped to the authenticated user.
      navigate(`/analysis/${selectedOrgan.id}/result`, {
        state: {
          result: response.data,
          previewUrl: URL.createObjectURL(selectedFile),
        },
      });
    } catch (err) {
      console.error(err);
      if (err.response?.status === 503 && err.response?.data?.model_unavailable) {
        setMissingModelNotice({
          organ: selectedOrgan.name,
          hint: err.response.data.model_path_hint || selectedOrgan.modelPathHint,
          error: err.response.data.error,
        });
        toast.error(`Model weights required for ${selectedOrgan.name}`);
      } else {
        const msg = err.response?.data?.error || 'Analysis failed. Please verify the scan format.';
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const organIsAvailable =
    modelStatus && selectedOrgan
      ? Boolean(modelStatus[selectedOrgan.id]?.available)
      : true; // default optimistic until backend confirms

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8 space-y-10">
      {loading && <LoadingAnimation organId={selectedOrgan?.id} />}

      {/* When no organ is in the route, show OrganSelector */}
      {!organId && (
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-white">Select Diagnostic Modality</h1>
            <p className="text-slate-400 max-w-xl mx-auto text-sm">
              All five organ detection pipelines are ready. Select an organ below to proceed with scan analysis.
            </p>
          </div>
          <OrganSelector selectedOrgan={selectedOrgan} onSelect={handleOrganSelect} modelStatuses={modelStatus} />
        </div>
      )}

      {/* When an organ is selected */}
      {selectedOrgan && (
        <div className="space-y-6 animate-slide-up">
          {/* Header Card */}
          <div className="glass-card p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
               style={{ borderColor: `${selectedOrgan.color}40` }}>
            <div className="flex items-center gap-4">
              <div
                className="text-4xl p-3.5 rounded-2xl bg-white/5 border border-white/10"
                style={{ boxShadow: `inset 0 0 15px ${selectedOrgan.color}35` }}
              >
                {selectedOrgan.icon}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold text-white">{selectedOrgan.name} Detection</h1>
                  <span
                    className="text-xs px-2.5 py-0.5 rounded-full font-semibold"
                    style={{ backgroundColor: `${selectedOrgan.color}25`, color: selectedOrgan.color }}
                  >
                    {selectedOrgan.modality}
                  </span>
                </div>
                <p className="text-slate-400 text-xs mt-1">
                  Architecture: <span className="text-slate-300 font-mono">{selectedOrgan.architecture}</span>
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate('/analysis')}
              className="btn-outline text-xs py-2 px-4 shrink-0"
            >
              ← Choose Different Organ
            </button>
          </div>

          {/* Model Weights Pending Warning if backend reports unavailable */}
          {!organIsAvailable && (
            <div className="glass-card border-amber-500/40 bg-amber-500/5 p-5 space-y-3">
              <div className="flex items-start gap-3">
                <span className="text-2xl">⏳</span>
                <div className="space-y-1">
                  <h3 className="font-bold text-amber-300 text-sm">Model Checkpoint Awaiting Placement</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    The {selectedOrgan.name} prediction pipeline is fully configured. To activate predictions for this organ,
                    place your trained weights file at:
                  </p>
                  <div className="mt-2 p-2 rounded bg-void-950/80 border border-white/10 flex items-center justify-between">
                    <code className="text-xs font-mono text-quantum-300 select-all">
                      {selectedOrgan.modelPathHint}
                    </code>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(selectedOrgan.modelPathHint);
                        toast.success('Path copied to clipboard!');
                      }}
                      className="text-xs text-slate-400 hover:text-white px-2 py-0.5"
                    >
                      Copy Path
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Once the file is saved, the model will initialize automatically on your next upload without restarting the server.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Setup Modal/Notice if 503 was returned */}
          {missingModelNotice && (
            <div className="glass-card border-red-500/40 bg-red-500/5 p-5 space-y-3 animate-fade-in">
              <div className="flex items-start gap-3">
                <span className="text-2xl">⚠️</span>
                <div className="space-y-2">
                  <h3 className="font-bold text-red-300 text-sm">Model Checkpoint Not Found on Server</h3>
                  <p className="text-xs text-slate-300">
                    {missingModelNotice.error}
                  </p>
                  <div className="p-2.5 rounded bg-void-950 border border-white/10 font-mono text-xs text-quantum-300">
                    Target Path: {missingModelNotice.hint}
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => navigate('/models')}
                      className="text-xs text-quantum-400 hover:underline"
                    >
                      View All Model Setup Guides →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Upload Dropzone */}
          <div className="glass-card p-2 sm:p-4">
            <UploadZone
              onFile={handleAnalyze}
              disabled={loading}
              title={`Upload ${selectedOrgan.modality} Scan for ${selectedOrgan.name}`}
              subtitle={`Drag & drop or click to upload your ${selectedOrgan.sampleScanType || selectedOrgan.modality} image`}
            />
          </div>

          {/* Supported Target Classes */}
          <div className="glass-card p-4 space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
              Diagnostic Target Classes ({selectedOrgan.classes.length})
            </span>
            <div className="flex flex-wrap gap-1.5">
              {selectedOrgan.classes.map((cls) => (
                <span
                  key={cls}
                  className="px-2.5 py-1 rounded-md text-xs font-mono bg-white/5 border border-white/10 text-slate-300"
                >
                  {cls}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalysisPage;
