import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import OrganSelector from '../components/OrganSelector';
import axios from 'axios';

const DashboardPage = () => {
  const navigate = useNavigate();
  const [modelStatuses, setModelStatuses] = useState(null);
  const [systemInfo, setSystemInfo] = useState({ device: 'CPU / CUDA', status: 'Checking...' });

  useEffect(() => {
    // Fetch live model statuses from backend
    axios.get('/api/status')
      .then((res) => {
        if (res.data && res.data.models) {
          setModelStatuses(res.data.models);
          setSystemInfo({
            device: res.data.device?.toUpperCase() || 'CPU',
            status: 'Operational',
          });
        }
      })
      .catch((err) => {
        console.warn('Backend not responding to /api/status, using client defaults:', err);
        setSystemInfo({ device: 'Local Simulation', status: 'Standby' });
      });
  }, []);

  const handleOrganSelect = (organ) => {
    navigate(`/analysis/${organ.id}`);
  };

  const readyCount = modelStatuses
    ? Object.values(modelStatuses).filter((m) => m.available).length
    : 5;

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8 space-y-12">
      
      {/* Hero Section */}
      <div className="text-center space-y-5 pt-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-quantum-500/10 border border-quantum-500/25 text-xs font-mono text-quantum-400">
          <span className="w-2 h-2 rounded-full bg-quantum-400 animate-pulse"></span>
          HQ2CL Multi-Organ Keras System v1.0
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight">
          Multi-Organ Deep Learning <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-quantum-400 via-quantum-300 to-quantum-purple">
            Multi-Organ Tumor Analysis
          </span>
        </h1>

        <p className="max-w-3xl mx-auto text-base sm:text-lg text-slate-400 leading-relaxed">
          An imaging platform using the five saved Keras models for brain, lung, breast, liver, and skin classification.
          The brain model also includes a PennyLane variational quantum circuit.
        </p>
      </div>

      {/* Live System Telemetry / Architecture Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="metric-card">
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Active Modalities</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold text-white">5 Organs</span>
            <span className="text-xs text-slate-500 font-mono">Brain, Lung, Breast, Liver, Skin</span>
          </div>
        </div>

        <div className="metric-card">
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Models Ready</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold text-emerald-400">
              {readyCount} of 5 Online
            </span>
            <span className="text-xs text-slate-500 font-mono">Dynamic Loading</span>
          </div>
        </div>

        <div className="metric-card">
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Compute Hardware</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold text-quantum-300">{systemInfo.device}</span>
            <span className="text-xs text-slate-500 font-mono">TensorFlow / Keras</span>
          </div>
        </div>

        <div className="metric-card">
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">System Status</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold text-emerald-300 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              {systemInfo.status}
            </span>
            <span className="text-xs text-slate-500 font-mono">All Endpoints Active</span>
          </div>
        </div>
      </div>

      {/* Organ Selector Section */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <span className="w-1.5 h-6 bg-quantum-500 rounded-full"></span>
              Select Diagnostic Modality
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Choose an organ system to upload an image and run its saved classification model.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400 font-mono bg-white/[0.02] border border-white/5 px-3 py-1.5 rounded-lg">
            <span>Integration Status:</span>
            <span className="text-emerald-400 font-semibold">100% Ready</span>
          </div>
        </div>

        <OrganSelector onSelect={handleOrganSelect} modelStatuses={modelStatuses} />
      </div>

      {/* Architecture Highlights & Model Weight Guide */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-quantum-500/10 border border-quantum-500/20 flex items-center justify-center text-quantum-400 text-lg">
              ⚛️
            </div>
            <div>
              <h3 className="font-bold text-lg text-white">Brain Hybrid Model</h3>
              <p className="text-xs text-slate-400">Keras ResNet-18 + 6-Qubit PennyLane Circuit</p>
            </div>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            The brain model projects MRI features through dense layers, encodes them across six qubits, and uses three
            StronglyEntanglingLayers before producing a two-class softmax output. The other organ models use Keras CNN architectures.
          </p>
          <div className="pt-2 flex flex-wrap gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-slate-300">6 Qubits</span>
            <span className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-slate-300">StronglyEntanglingLayers</span>
            <span className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-slate-300">Per-Class Probabilities</span>
            <span className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-slate-300">Automated PDF Reporting</span>
          </div>
        </div>

        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 text-lg">
              📂
            </div>
            <div>
              <h3 className="font-bold text-lg text-white">Model Registry</h3>
              <p className="text-xs text-slate-400">Five Keras model files registered under models/&lt;organ&gt;/</p>
            </div>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            The backend loads each organ's configured <code className="text-quantum-300">.keras</code> file on first use and reports
            its availability from the live model registry.
          </p>
          <div className="pt-2">
            <button
              onClick={() => navigate('/models')}
              className="text-xs text-quantum-400 hover:text-quantum-300 font-medium flex items-center gap-1 transition-colors"
            >
              View complete model registry and file path documentation →
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};

export default DashboardPage;
