import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { setSession } from '../lib/api';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/dashboard';

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const isRegister = mode === 'register';

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
    const payload = isRegister
      ? { name: form.name, email: form.email, password: form.password }
      : { email: form.email, password: form.password };

    setLoading(true);
    try {
      const { data } = await api.post(endpoint, payload);
      setSession(data.token, data.user);
      toast.success(isRegister ? `Welcome, ${data.user.name}!` : 'Signed in successfully');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.error || 'Authentication failed. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-16 px-4">
      <div className="glass-card p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="text-3xl">⚛️</div>
          <h1 className="text-2xl font-bold text-white">
            {isRegister ? 'Create your account' : 'Sign in to HQ2CL'}
          </h1>
          <p className="text-slate-400 text-sm">
            {isRegister
              ? 'Persist your scans and analysis history securely.'
              : 'Access your stored scans and diagnostic history.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Full Name</label>
              <input
                className="input-quantum"
                type="text"
                value={form.name}
                onChange={update('name')}
                placeholder="Jane Doe"
                required
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Email</label>
            <input
              className="input-quantum"
              type="email"
              value={form.email}
              onChange={update('email')}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Password</label>
            <input
              className="input-quantum"
              type="password"
              value={form.password}
              onChange={update('password')}
              placeholder={isRegister ? 'At least 6 characters' : '••••••••'}
              minLength={isRegister ? 6 : undefined}
              required
            />
          </div>

          <button type="submit" disabled={loading} className="btn-quantum w-full justify-center">
            {loading ? 'Please wait…' : isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div className="text-center text-sm text-slate-400">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            type="button"
            onClick={() => setMode(isRegister ? 'login' : 'register')}
            className="text-quantum-400 hover:text-quantum-300 font-medium"
          >
            {isRegister ? 'Sign in' : 'Register'}
          </button>
        </div>

        <div className="text-center">
          <Link to="/dashboard" className="text-xs text-slate-500 hover:text-slate-300">
            ← Continue without an account
          </Link>
        </div>
      </div>
    </div>
  );
}
