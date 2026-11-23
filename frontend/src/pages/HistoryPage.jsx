import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ORGANS } from '../config/organs';
import toast from 'react-hot-toast';
import api, { useAuth, historyImageUrl } from '../lib/api';

const NORMAL_LABELS = [
  'no tumor',
  'normal',
  'benign',
  'healthy',
  'normal skin',
  'benign tissue',
];

export default function HistoryPage() {
  const { isAuthenticated } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('all');

  const loadHistory = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const { data } = await api.get('/api/history');
      setHistory(data.history || []);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load history from server.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this analysis record and its stored scan?')) return;
    try {
      await api.delete(`/api/history/${id}`);
      setHistory((prev) => prev.filter((item) => item.id !== id));
      toast.success('Record deleted');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete record.');
    }
  };

  const handleExport = () => {
    if (history.length === 0) {
      toast.error('No history records to export.');
      return;
    }
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(history, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `hq2cl_history_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    toast.success('Exported history as JSON');
  };

  // ── Unauthenticated state ──────────────────────────────────────────────────
  if (!isAuthenticated) {
    return (
      <div className="max-w-6xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
        <div className="glass-card p-12 text-center space-y-4">
          <div className="text-4xl">🔒</div>
          <h3 className="text-lg font-bold text-white">Sign in to view your history</h3>
          <p className="text-slate-400 text-sm max-w-sm mx-auto">
            Analysis records and uploaded scans are stored securely in your account.
          </p>
          <Link to="/login" className="btn-quantum text-sm py-2 px-5 inline-flex">
            Sign in / Register
          </Link>
        </div>
      </div>
    );
  }

  const filteredHistory = selectedFilter === 'all'
    ? history
    : history.filter((item) => (item.organ || '').toLowerCase() === selectedFilter.toLowerCase());

  return (
    <div className="max-w-6xl mx-auto py-10 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Diagnostic Inference History</h1>
          <p className="text-slate-400 text-sm mt-1">
            Your stored scans and analyses, persisted in MongoDB with the original images in GridFS.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={loadHistory} disabled={loading} className="btn-outline text-xs py-2 px-3.5">
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
          {history.length > 0 && (
            <button onClick={handleExport} className="btn-outline text-xs py-2 px-3.5">
              Export JSON ↓
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      {history.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <button
            onClick={() => setSelectedFilter('all')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              selectedFilter === 'all'
                ? 'bg-quantum-500 text-white shadow-quantum'
                : 'bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            All Modalities ({history.length})
          </button>
          {Object.values(ORGANS).map((organ) => {
            const count = history.filter((h) => (h.organ || '').toLowerCase() === organ.id).length;
            if (count === 0) return null;
            return (
              <button
                key={organ.id}
                onClick={() => setSelectedFilter(organ.id)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 ${
                  selectedFilter === organ.id
                    ? 'bg-quantum-500 text-white shadow-quantum'
                    : 'bg-white/5 text-slate-400 hover:text-white'
                }`}
              >
                <span>{organ.icon}</span>
                <span>{organ.name} ({count})</span>
              </button>
            );
          })}
        </div>
      )}

      {/* History Table or Empty State */}
      {filteredHistory.length === 0 ? (
        <div className="glass-card p-12 text-center space-y-3">
          <div className="text-4xl">📋</div>
          <h3 className="text-lg font-bold text-white">No Analysis Records Found</h3>
          <p className="text-slate-400 text-sm max-w-sm mx-auto">
            {history.length === 0
              ? 'Upload a medical scan from the Dashboard or Analysis page to view saved clinical inference records.'
              : 'No records matching the selected organ filter.'}
          </p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/5 border-b border-white/10 text-xs text-slate-400 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3.5 font-semibold">Scan</th>
                  <th className="px-6 py-3.5 font-semibold">Timestamp</th>
                  <th className="px-6 py-3.5 font-semibold">Organ &amp; Modality</th>
                  <th className="px-6 py-3.5 font-semibold">Diagnostic Output</th>
                  <th className="px-6 py-3.5 font-semibold">Confidence</th>
                  <th className="px-6 py-3.5 font-semibold">Pipeline</th>
                  <th className="px-6 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {filteredHistory.map((item) => {
                  const organ = ORGANS[item.organ] || {
                    name: item.organName || item.organ,
                    icon: '🔬',
                    color: '#00d4ff',
                    modality: item.modality || 'Scan',
                  };

                  const predLower = (item.prediction || '').toLowerCase();
                  const isAnomaly = !NORMAL_LABELS.some((nl) => predLower === nl);

                  return (
                    <tr key={item.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="px-6 py-3">
                        {item.image_file_id ? (
                          <a
                            href={historyImageUrl(item.id)}
                            target="_blank"
                            rel="noreferrer"
                            title="View original scan"
                          >
                            <img
                              src={historyImageUrl(item.id)}
                              alt="scan"
                              className="w-14 h-14 object-cover rounded-lg border border-white/10 bg-black/40"
                              onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }}
                            />
                          </a>
                        ) : (
                          <div className="w-14 h-14 rounded-lg border border-white/10 bg-white/[0.02] flex items-center justify-center text-slate-600 text-xs">
                            N/A
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-xs font-mono text-slate-400 whitespace-nowrap">
                        {item.timestamp
                          ? new Date(item.timestamp).toLocaleString(undefined, {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : '—'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <span className="text-xl">{organ.icon}</span>
                          <div>
                            <span className="font-semibold text-white block text-sm">{organ.name}</span>
                            <span className="text-xs text-slate-500 font-mono">{organ.modality}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                            isAnomaly
                              ? 'bg-red-500/15 text-red-400 border border-red-500/30'
                              : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          }`}
                        >
                          <span>{isAnomaly ? '🔴' : '🟢'}</span>
                          {item.prediction}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-mono font-bold text-quantum-300 whitespace-nowrap">
                        {(Number(item.confidence) * 100).toFixed(1)}%
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500 font-mono whitespace-nowrap">
                        {item.framework === 'tensorflow' ? 'CNN (TensorFlow)' : 'Quantum Hybrid (PennyLane)'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="text-xs font-semibold text-red-400 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 rounded-lg px-3 py-1.5 transition-colors"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
