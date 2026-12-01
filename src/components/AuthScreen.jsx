import { useState } from 'react';
import { authErrorMessage } from '../data/useAuth.js';

// Sign in, create an account, or get a password-reset email.
export default function AuthScreen({ auth }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup' | 'reset'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  function switchTo(next) {
    setMode(next);
    setError('');
    setNotice('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    if (mode === 'signup' && !name.trim()) {
      setError('Enter your name so your team knows who you are.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'signin') await auth.signIn(email, password);
      if (mode === 'signup') await auth.signUp(name, email, password);
      if (mode === 'reset') {
        await auth.resetPassword(email);
        setNotice('If that email has an account, a reset link is on its way. Check spam too.');
      }
    } catch (err) {
      // Don't reveal whether an email has an account when resetting.
      if (mode === 'reset' && err?.code === 'auth/user-not-found') {
        setNotice('If that email has an account, a reset link is on its way. Check spam too.');
      } else {
        setError(authErrorMessage(err));
      }
    } finally {
      setBusy(false);
    }
  }

  const titles = {
    signin: 'Sign in',
    signup: 'Create an account',
    reset: 'Reset your password',
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="hero-eyebrow">OR reference</div>
        <h1 className="auth-brand">Surgical Preference Cards</h1>
        <h2 className="auth-title">{titles[mode]}</h2>
        {mode === 'signup' && (
          <p className="auth-hint">
            After you sign up, an admin on your team approves your account before you can see the
            cards.
          </p>
        )}
        {mode === 'reset' && (
          <p className="auth-hint">Enter your email and we&rsquo;ll send you a link to set a new password.</p>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === 'signup' && (
            <label className="field">
              <span>Your name</span>
              <input
                type="text"
                autoComplete="name"
                placeholder="First and last name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
          )}
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              autoComplete="email"
              inputMode="email"
              autoCapitalize="none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          {mode !== 'reset' && (
            <label className="field">
              <span>Password</span>
              <input
                type="password"
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                placeholder={mode === 'signup' ? 'At least 6 characters' : ''}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
          )}

          {error && <p className="auth-error" role="alert">{error}</p>}
          {notice && <p className="auth-notice" role="status">{notice}</p>}

          <button type="submit" className="btn btn-primary auth-submit" disabled={busy}>
            {busy ? 'Please wait…' : titles[mode]}
          </button>
        </form>

        <div className="auth-links">
          {mode === 'signin' && (
            <>
              <button type="button" onClick={() => switchTo('signup')}>
                Create an account
              </button>
              <button type="button" onClick={() => switchTo('reset')}>
                Forgot password?
              </button>
            </>
          )}
          {mode !== 'signin' && (
            <button type="button" onClick={() => switchTo('signin')}>
              ← Back to sign in
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
