import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Key } from 'lucide-react';
import { forgotPassword } from '../services/api';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [resetLink, setResetLink] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setResetLink('');

    if (!email) {
      setError('Please enter your email address');
      return;
    }

    setLoading(true);
    try {
      const res = await forgotPassword(email);
      setMessage(res.message);
      if (res.token) {
        // Build mock reset link for easy testing
        setResetLink(`/reset-password/${res.token}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to request password reset');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col justify-center items-center px-4 py-12 bg-slate-50 dark:bg-darkBg animate-fade-in">
      <div className="w-full max-w-md bg-white dark:bg-darkCard rounded-3xl border border-slate-100 dark:border-darkBorder shadow-xl p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-2xl bg-primary-50 dark:bg-primary-950/30 text-primary-600 dark:text-primary-400 mb-2">
            <Key className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Recover Password</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Enter your email and we'll generate a password reset link</p>
        </div>

        {error && (
          <div className="bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-450 border border-rose-100 dark:border-rose-950/30 px-4 py-2.5 rounded-xl text-xs font-semibold text-center">
            {error}
          </div>
        )}

        {message && (
          <div className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 border border-emerald-100 dark:border-emerald-950/30 px-4 py-2.5 rounded-xl text-xs font-semibold text-center space-y-2">
            <p>{message}</p>
            {resetLink && (
              <div className="mt-3 pt-3 border-t border-emerald-100 dark:border-emerald-950/30">
                <p className="text-slate-500 dark:text-slate-400 font-normal mb-1">Development Shortcut Link:</p>
                <Link to={resetLink} className="text-primary-500 hover:underline font-bold block truncate">
                  Click here to Reset Password
                </Link>
              </div>
            )}
          </div>
        )}

        {!message && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350 uppercase">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 text-slate-400 w-4.5 h-4.5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-slate-50 dark:bg-slate-800/80 text-slate-850 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 pl-10 pr-4 outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-primary-500 text-sm transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-600 hover:bg-primary-700 text-white rounded-xl py-2.5 font-bold shadow-md shadow-primary-500/10 transition-all flex items-center justify-center space-x-2 active:scale-[0.99] disabled:bg-primary-400"
            >
              {loading ? 'Processing...' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <div className="border-t border-slate-100 dark:border-slate-800 pt-6 text-center">
          <Link to="/login" className="inline-flex items-center space-x-1.5 text-xs text-slate-500 hover:text-primary-500 font-medium">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Login</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
