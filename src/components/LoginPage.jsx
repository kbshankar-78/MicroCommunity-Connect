import React, { useState } from 'react';
import { Globe, Mail, Lock, User, AtSign, ArrowRight } from 'lucide-react';
import { DEMO_ACCOUNT } from '../data/seedData';

export default function LoginPage({ onLoginSuccess }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState(DEMO_ACCOUNT.email);
  const [userId, setUserId] = useState(DEMO_ACCOUNT.userId);
  const [username, setUsername] = useState(DEMO_ACCOUNT.username);
  const [password, setPassword] = useState(DEMO_ACCOUNT.password);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter your Email ID and Password.');
      return;
    }

    if (mode === 'signup' && (!username.trim() || !userId.trim())) {
      setError('Please choose a Username and User ID for your profile.');
      return;
    }

    const formattedUserId =
      mode === 'signup'
        ? userId.startsWith('@')
          ? userId.trim()
          : `@${userId.trim()}`
        : email.trim().toLowerCase() === DEMO_ACCOUNT.email.toLowerCase()
        ? DEMO_ACCOUNT.userId
        : `@${email.trim().split('@')[0]}`;
    const displayUsername =
      mode === 'signup'
        ? username.trim()
        : email.trim().toLowerCase() === DEMO_ACCOUNT.email.toLowerCase()
        ? DEMO_ACCOUNT.username
        : email.split('@')[0];

    onLoginSuccess({
      id: 'user-' + email.toLowerCase().replace(/[^a-z0-9]/g, ''),
      email: email.trim(),
      userId: formattedUserId || `@${email.split('@')[0]}`,
      username: displayUsername,
      city: DEMO_ACCOUNT.city,
      lat: DEMO_ACCOUNT.lat,
      lng: DEMO_ACCOUNT.lng
    });
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col justify-center px-4 py-10">
      <main className="w-full max-w-md mx-auto">
        <div className="text-center mb-6 space-y-2">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-forest text-cream flex items-center justify-center shadow-sm">
            <Globe className="w-6 h-6" />
          </div>
          <h1 className="font-display text-3xl font-bold text-forest-dark">MCConnect</h1>
          <p className="text-sm text-slate-600">
            Find your people. Share the stories and traditions that make every community unique.
          </p>
        </div>

          <div className="bg-white rounded-3xl border-2 border-sage p-7 sm:p-9 shadow-xl">
            <div className="flex gap-2 p-1 rounded-full bg-cream border border-sage/50 mb-6">
              <button
                type="button"
                onClick={() => setMode('signin')}
                className={`flex-1 py-2 text-sm font-bold rounded-full transition ${
                  mode === 'signin' ? 'bg-forest text-cream shadow-sm' : 'text-slate-600 hover:text-forest'
                }`}
              >
                Sign In with Email
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`flex-1 py-2 text-sm font-bold rounded-full transition ${
                  mode === 'signup' ? 'bg-forest text-cream shadow-sm' : 'text-slate-600 hover:text-forest'
                }`}
              >
                Create New Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Full Username</label>
                    <div className="relative">
                      <User className="w-4 h-4 text-forest absolute left-3.5 top-3" />
                      <input
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="e.g., Balaji R"
                        className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-cream border border-sage text-sm focus:outline-none focus:border-forest"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Custom User ID</label>
                    <div className="relative">
                      <AtSign className="w-4 h-4 text-forest absolute left-3.5 top-3" />
                      <input
                        type="text"
                        required
                        value={userId}
                        onChange={(e) => setUserId(e.target.value)}
                        placeholder="@balaji_rit"
                        className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-cream border border-sage text-sm focus:outline-none focus:border-forest"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email ID</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-forest absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-cream border border-sage text-sm focus:outline-none focus:border-forest"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-forest absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-cream border border-sage text-sm focus:outline-none focus:border-forest"
                  />
                </div>
              </div>

              {error && (
                <p className="text-xs font-semibold text-terracotta bg-terracotta/10 px-3 py-2 rounded-lg">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-forest hover:bg-forest-dark text-cream font-bold text-sm flex items-center justify-center gap-2 shadow-md transition"
              >
                <span>{mode === 'signin' ? 'Enter MCConnect Platform' : 'Create Account & Enter'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

          </div>
        <p className="mt-4 text-center text-[11px] text-slate-500">
          Demo sign-in: <span className="font-semibold">{DEMO_ACCOUNT.email}</span> /{' '}
          <span className="font-semibold">{DEMO_ACCOUNT.password}</span>
        </p>
      </main>
    </div>
  );
}
