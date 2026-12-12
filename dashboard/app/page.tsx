"use client";

import { type FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseClient } from "@/lib/supabase/client";

type AuthMode = "sign-in" | "sign-up";

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Authentication request failed.";
}

export default function HomePage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function checkExistingSession() {
      try {
        const { data, error } = await getSupabaseClient().auth.getSession();

        if (!isMounted) {
          return;
        }

        if (error) {
          setErrorMessage(error.message);
        } else if (data.session) {
          router.replace("/dashboard");
        }
      } catch (cause) {
        if (isMounted) {
          setErrorMessage(getErrorMessage(cause));
        }
      }
    }

    void checkExistingSession();

    return () => {
      isMounted = false;
    };
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setNotice(null);
    setIsSubmitting(true);

    try {
      const supabase = getSupabaseClient();

      if (mode === "sign-in") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });

        if (error) {
          throw error;
        }

        router.replace("/dashboard");
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard`,
        },
      });

      if (error) {
        throw error;
      }

      if (data.session) {
        router.replace("/dashboard");
      } else {
        setNotice("Check your email to confirm your account, then come back to sign in.");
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
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="brand-row">
          <span className="brand-mark" aria-hidden="true">
            TV
          </span>
          <span className="brand-name">TabVault</span>
          <span className="brand-accent" aria-hidden="true" />
        </div>

        <p className="eyebrow">YOUR TAB LIBRARY</p>
        <h1 id="auth-title">
          {mode === "sign-in" ? "Welcome back." : "Save your place."}
        </h1>
        <p className="auth-description">
          {mode === "sign-in"
            ? "Sign in to pick up where your browsing left off."
            : "Create an account to keep your saved sessions together."}
        </p>

        <div className="auth-mode" aria-label="Account action">
          <button
            type="button"
            className={mode === "sign-in" ? "mode-button selected" : "mode-button"}
            aria-pressed={mode === "sign-in"}
            onClick={() => changeMode("sign-in")}
          >
            Sign in
          </button>
          <button
            type="button"
            className={mode === "sign-up" ? "mode-button selected" : "mode-button"}
            aria-pressed={mode === "sign-up"}
            onClick={() => changeMode("sign-up")}
          >
            Create account
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="field">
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

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
              placeholder="At least 8 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              required
            />
          </label>

          {errorMessage && (
            <p className="feedback error-feedback" role="alert">
              {errorMessage}
            </p>
          )}
          {notice && (
            <p className="feedback notice-feedback" role="status">
              {notice}
            </p>
          )}

          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? "Please wait…"
              : mode === "sign-in"
                ? "Sign in"
                : "Create account"}
          </button>
        </form>

        <p className="privacy-note">
          Your saved sessions are private to your account.
        </p>
      </section>
    </main>
  );
}
