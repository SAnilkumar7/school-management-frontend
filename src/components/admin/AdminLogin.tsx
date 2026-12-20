import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Shield, Lock, Mail, AlertTriangle, ArrowRight, KeyRound, ShieldCheck } from 'lucide-react';

interface AdminLoginProps {
  onSuccessLogin: () => void;
  onBackToHome: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onSuccessLogin, onBackToHome }) => {
  const { loginAdmin, getAdminStatus, bootstrapAdmin } = useAuth();
  const [needsSetup, setNeedsSetup] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    getAdminStatus().then((status) => {
      if (active) {
        setNeedsSetup(status.needs_setup);
        setCheckingStatus(false);
      }
    });
    return () => {
      active = false;
    };
  }, [getAdminStatus]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (password.length < 14) {
      setErrorMessage('Admin policy violation: Administrative passwords must be at least 14 characters long.');
      return;
    }

    if (needsSetup && password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please verify both entries.');
      return;
    }

    setLoading(true);
    const res = needsSetup
      ? await bootstrapAdmin(email, password)
      : await loginAdmin(email, password);
    setLoading(false);

    if (res.success) {
      onSuccessLogin();
    } else {
      setErrorMessage(res.message);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        {/* Banner */}
        <div className="bg-slate-900 p-8 text-white text-center relative overflow-hidden border-b border-slate-800">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/20 text-amber-400 mx-auto flex items-center justify-center mb-3 border border-amber-400/20">
            <Shield className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-black text-white">AcademiaPro Staff Console</h1>
          <p className="text-xs text-slate-300 mt-1">
            {needsSetup
              ? 'First-Time SuperAdmin Account Initialization'
              : 'Restricted Administrative Access & Results Management'}
          </p>
          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/80 text-[10px] font-mono text-amber-300 border border-slate-700">
            <KeyRound className="w-3 h-3" />
            <span>Argon2id Hash • 120-Min JWT Session Limit</span>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {!checkingStatus && needsSetup && (
            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs space-y-1 text-amber-900">
              <div className="flex items-center gap-1.5 font-bold">
                <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Initial SuperAdmin Setup Required</span>
              </div>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                No administrator account exists yet. Create your institutional SuperAdmin credentials (minimum 14 characters) to claim the console.
              </p>
            </div>
          )}

          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Administrative Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="email"
                  required
                  placeholder="admin@institution.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:border-slate-900 focus:bg-white transition"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Password (min 14 characters)
                </label>
                <span className="text-[10px] text-slate-400 font-mono">{password.length}/14 chars</span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="password"
                  required
                  placeholder="••••••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:border-slate-900 focus:bg-white transition font-mono"
                />
              </div>
            </div>

            {needsSetup && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Confirm SuperAdmin Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:border-slate-900 focus:bg-white transition font-mono"
                  />
                </div>
              </div>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading || checkingStatus}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <span>
                  {checkingStatus
                    ? 'Checking Console Status...'
                    : needsSetup
                    ? 'Initialize SuperAdmin Console'
                    : 'Authorize Administrative Session'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
            <span>Protected by Rate Limiter &amp; Audit Logger</span>
            <button
              onClick={onBackToHome}
              className="text-slate-800 hover:text-slate-950 font-bold cursor-pointer"
            >
              ← Public Site
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
