import { type FormEvent, useState } from 'react';
import { getDashboardUrl, getSupabaseClient } from '../lib/supabase';

type AuthMode = 'sign-in' | 'sign-up';

type AuthPanelProps = {
  initialError?: string | null;
};

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Authentication request failed.';
}

export function AuthPanel({ initialError }: AuthPanelProps) {
  const [mode, setMode] = useState<AuthMode>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(initialError ?? null);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setNotice(null);
    setIsSubmitting(true);

    try {
      const supabase = getSupabaseClient();

      if (mode === 'sign-in') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });

        if (error) {
          throw error;
        }

        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: new URL('/dashboard', getDashboardUrl()).toString(),
        },
      });

      if (error) {
        throw error;
      }

      if (!data.session) {
        setNotice('Check your email to confirm your account, then sign in here and on the dashboard.');
      }
    } catch (cause) {
      setErrorMessage(getErrorMessage(cause));
    } finally {
      setIsSubmitting(false);
    }
  }

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setErrorMessage(null);
    setNotice(null);
  }

  return (
    <main className="auth-popup">
      <header className="auth-popup-header">
        <span className="brand-mark" aria-hidden="true">
          TV
        </span>
        <span className="auth-brand-name">TabVault</span>
      </header>

      <section className="auth-popup-content" aria-labelledby="auth-title">
        <p className="auth-eyebrow">YOUR TAB LIBRARY</p>
        <h1 id="auth-title">{mode === 'sign-in' ? 'Welcome back.' : 'Save your place.'}</h1>
        <p className="auth-description">
          {mode === 'sign-in'
            ? 'Sign in with the same account you use on the dashboard.'
            : 'Create one account to use across TabVault.'}
        </p>

        <div className="auth-mode" aria-label="Account action">
          <button
            type="button"
            className={mode === 'sign-in' ? 'mode-button selected' : 'mode-button'}
            aria-pressed={mode === 'sign-in'}
            onClick={() => changeMode('sign-in')}
          >
            Sign in
          </button>
          <button
            type="button"
            className={mode === 'sign-up' ? 'mode-button selected' : 'mode-button'}
            aria-pressed={mode === 'sign-up'}
            onClick={() => changeMode('sign-up')}
          >
            Create account
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="auth-field">
            <span>Email address</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label className="auth-field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
              placeholder="At least 8 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              required
            />
          </label>

          {errorMessage && (
            <p className="auth-feedback auth-error" role="alert">
              {errorMessage}
            </p>
          )}
          {notice && (
            <p className="auth-feedback auth-notice" role="status">
              {notice}
            </p>
          )}

          <button className="auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? 'Please wait…'
              : mode === 'sign-in'
                ? 'Sign in'
                : 'Create account'}
          </button>
        </form>

        <a
          className="dashboard-link"
          href={getDashboardUrl()}
          target="_blank"
          rel="noreferrer"
        >
          Open the saved sessions dashboard
        </a>
        <p className="auth-footnote">Sign in separately on each app with the same email and password.</p>
      </section>
    </main>
  );
}
