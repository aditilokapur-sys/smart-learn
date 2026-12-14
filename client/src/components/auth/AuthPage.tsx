import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Lock, Mail, Sparkles, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Mascot } from '../common/Mascot';

export const AuthPage: React.FC = () => {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pinCode, setPinCode] = useState('1234');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password, pinCode);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to continue');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      await login('demo@smartlearn.edu', 'SmartLearn123!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo login unavailable');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 md:p-8 bg-gradient-to-br from-pastel-cream via-pastel-peach/45 to-pastel-lavender/45">
      <div className="max-w-5xl w-full grid md:grid-cols-2 gap-8 items-center">
        {/* Left Calm Welcome Panel */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6 p-4 md:p-6"
        >
          <div className="inline-flex items-center gap-2 bg-pastel-lavender px-4 py-2 rounded-full text-purple-900 font-bold text-sm">
            <Heart className="w-4 h-4 fill-purple-500 text-purple-500" />
            <span>Calm, Inclusive & Adaptive Learning</span>
          </div>

          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-800 leading-tight">
            SMART LEARN
          </h1>
          <p className="text-lg text-slate-600 leading-relaxed">
            A gentle, personalized learning companion designed for children with intellectual and
            developmental disabilities—combining visual stories, calm audio, interactive play, and
            adaptive pacing.
          </p>

          <Mascot
            mascotId="pip"
            message="Hi there! Every child learns in their own wonderful way. Let's grow together!"
          />

          <div className="grid grid-cols-2 gap-3 pt-2">
            {[
              { label: '4 Core Subjects', sub: 'Maths, English, GK & EVS', bg: 'bg-pastel-blue/70' },
              { label: 'Adaptive Pace', sub: 'Adjusts gently to ability', bg: 'bg-pastel-mint/70' },
              { label: 'Positive Rewards', sub: 'Stars, stickers & effort', bg: 'bg-pastel-pink/70' },
              { label: 'Parent Insights', sub: 'Supportive progress charts', bg: 'bg-pastel-peach/70' },
            ].map((item) => (
              <div key={item.label} className={`${item.bg} rounded-2xl p-3.5 border border-white/80`}>
                <div className="font-extrabold text-slate-800 text-sm">{item.label}</div>
                <div className="text-xs text-slate-600 mt-0.5">{item.sub}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right Parent Auth Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="calm-card p-7 md:p-9 bg-white/95"
        >
          <div className="flex rounded-2xl bg-slate-100 p-1.5 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`flex-1 py-2.5 rounded-xl font-extrabold text-sm transition ${
                mode === 'login' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-600'
              }`}
            >
              Parent Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`flex-1 py-2.5 rounded-xl font-extrabold text-sm transition ${
                mode === 'register' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-600'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">
                  Parent / Guardian Name
                </label>
                <div className="relative">
                  <User className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Meera Patel"
                    className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 bg-pastel-cream focus:border-purple-400 outline-none font-semibold"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="parent@example.com"
                  className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 bg-pastel-cream focus:border-purple-400 outline-none font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 bg-pastel-cream focus:border-purple-400 outline-none font-semibold"
                />
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">
                  4-Digit Parent Access PIN
                </label>
                <input
                  type="text"
                  maxLength={4}
                  pattern="\d{4}"
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-pastel-cream focus:border-purple-400 outline-none font-semibold"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Used to switch between Child Mode and Parent Dashboard (default: 1234).
                </p>
              </div>
            )}

            {error && (
              <div role="alert" className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-3 text-sm font-bold">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="calm-button w-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white text-lg shadow-soft"
            >
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Parent Account'}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px bg-slate-200 flex-1" />
            <span className="text-xs font-bold text-slate-400 uppercase">or explore right away</span>
            <div className="h-px bg-slate-200 flex-1" />
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handleDemoLogin}
            className="calm-button w-full bg-pastel-mint hover:bg-emerald-200 text-emerald-950 border border-emerald-200"
          >
            <Sparkles className="w-5 h-5" />
            <span>Try Demo Family (Child: Aarav, PIN: 1234)</span>
          </button>
        </motion.div>
      </div>
    </div>
  );
};
