import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, CheckCircle, ShieldAlert } from 'lucide-react';

const Profile = () => {
  const { user, updateProfileUser } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Sync state with user context on mount or update
  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name || !email) {
      setError('Name and Email cannot be empty');
      return;
    }

    if (password && password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const payload = { name, email };
      if (password) {
        payload.password = password;
      }
      await updateProfileUser(payload);
      setSuccess('Profile updated successfully!');
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.response?.data?.message || 'Error occurred while updating profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="max-w-xl bg-white dark:bg-darkCard border border-slate-100 dark:border-darkBorder shadow-sm rounded-3xl p-6 md:p-8 space-y-6">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-slate-800 dark:text-white">Profile Settings</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Manage your account credentials</p>
        </div>

        {error && (
          <div className="bg-rose-50 text-rose-600 px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5">
            <ShieldAlert className="w-4.5 h-4.5" /> <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="bg-emerald-50 text-emerald-600 px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5">
            <CheckCircle className="w-4.5 h-4.5" /> <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-350 uppercase">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-3 text-slate-400 w-4.5 h-4.5" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 pl-10 pr-4 outline-none focus:bg-white focus:border-primary-500 text-sm transition-all"
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-350 uppercase">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 text-slate-400 w-4.5 h-4.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 pl-10 pr-4 outline-none focus:bg-white focus:border-primary-500 text-sm transition-all"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Change Password (Optional)</h3>

            <div className="space-y-4">
              {/* Password */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-650 dark:text-slate-400 uppercase">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 text-slate-400 w-4.5 h-4.5" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Leave blank to keep unchanged"
                    className="w-full bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 pl-10 pr-4 outline-none focus:bg-white focus:border-primary-500 text-sm transition-all"
                  />
                </div>
              </div>

              {/* Confirm Password */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-650 dark:text-slate-400 uppercase">Confirm New Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 text-slate-400 w-4.5 h-4.5" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Leave blank to keep unchanged"
                    className="w-full bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 pl-10 pr-4 outline-none focus:bg-white focus:border-primary-500 text-sm transition-all"
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-600 hover:bg-primary-700 text-white rounded-xl py-2.5 font-bold shadow-md shadow-primary-500/10 transition-all active:scale-[0.98] disabled:bg-primary-450"
          >
            {loading ? 'Saving Settings...' : 'Save Profile Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
