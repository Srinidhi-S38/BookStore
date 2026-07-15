import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, CheckCircle, ArrowLeft } from 'lucide-react';
import { resetPassword } from '../services/api';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!password || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await resetPassword(token, password);
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Token is invalid or has expired');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col justify-center items-center px-4 py-12 bg-slate-50 dark:bg-darkBg animate-fade-in">
      <div className="w-full max-w-md bg-white dark:bg-darkCard rounded-3xl border border-slate-100 dark:border-darkBorder shadow-xl p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-2xl bg-primary-50 dark:bg-primary-950/30 text-primary-600 dark:text-primary-400 mb-2">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Reset Password</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Enter your new secure password below</p>
        </div>

        {error && (
          <div className="bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-450 border border-rose-100 dark:border-rose-950/30 px-4 py-2.5 rounded-xl text-xs font-semibold text-center">
            {error}
          </div>
        )}

        {success ? (
          <div className="text-center py-4 space-y-3">
            <div className="flex justify-center text-emerald-500">
              <CheckCircle className="w-12 h-12" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Password Updated</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your password has been reset successfully. Redirecting you to login...
            </p>
            <div className="pt-2">
              <Link to="/login" className="text-sm font-bold text-primary-500 hover:underline">
                Go to Login Immediately
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* New Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350 uppercase">New Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-slate-400 w-4.5 h-4.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full bg-slate-50 dark:bg-slate-800/80 text-slate-850 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 pl-10 pr-10 outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-primary-500 text-sm transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-650"
                >
                  {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
            </div>

            {/* Confirm New Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350 uppercase">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-slate-400 w-4.5 h-4.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full bg-slate-50 dark:bg-slate-800/80 text-slate-850 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 pl-10 pr-4 outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-primary-500 text-sm transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-600 hover:bg-primary-700 text-white rounded-xl py-2.5 font-bold shadow-md shadow-primary-500/10 transition-all flex items-center justify-center space-x-2 active:scale-[0.99] disabled:bg-primary-400"
            >
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}

        {!success && (
          <div className="border-t border-slate-100 dark:border-slate-800 pt-6 text-center">
            <Link to="/login" className="inline-flex items-center space-x-1.5 text-xs text-slate-500 hover:text-primary-500 font-medium">
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Login</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
