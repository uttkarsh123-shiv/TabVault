"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseClient } from "@/lib/supabase/client";

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Could not complete the request.";
}

export default function DashboardPage() {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadAccount() {
      try {
        const { data, error } = await getSupabaseClient().auth.getUser();

        if (!isMounted) {
          return;
        }

        if (error) {
          setErrorMessage(error.message);
          setIsLoading(false);
          return;
        }

        if (!data.user) {
          router.replace("/");
          return;
        }

        setEmail(data.user.email ?? "Your account");
        setIsLoading(false);
      } catch (cause) {
        if (isMounted) {
          setErrorMessage(getErrorMessage(cause));
          setIsLoading(false);
        }
      }
    }

    void loadAccount();

    return () => {
      isMounted = false;
    };
  }, [router]);

  async function handleSignOut() {
    setIsSigningOut(true);
    setErrorMessage(null);

    try {
      const { error } = await getSupabaseClient().auth.signOut();

      if (error) {
        throw error;
      }

      router.replace("/");
      router.refresh();
    } catch (cause) {
      setErrorMessage(getErrorMessage(cause));
      setIsSigningOut(false);
    }
  }

  if (isLoading) {
    return (
      <main className="dashboard-message" role="status">
        Loading your account…
      </main>
    );
  }

  return (
    <main className="dashboard-shell">
      <header className="dashboard-header">
        <div className="dashboard-brand">
          <span className="brand-mark" aria-hidden="true">
            TV
          </span>
          <span>TabVault</span>
        </div>
        <button
          className="text-button"
          type="button"
          onClick={handleSignOut}
          disabled={isSigningOut}
        >
          {isSigningOut ? "Signing out…" : "Sign out"}
        </button>
      </header>

      <section className="dashboard-content">
        <p className="dashboard-kicker">YOUR WORKSPACE</p>
        <h1>Saved sessions</h1>
        <p className="dashboard-subtitle">Signed in as {email ?? "your account"}</p>

        <div className="sessions-card">
          <h2>All sessions</h2>
          {errorMessage ? (
            <p className="dashboard-message dashboard-error" role="alert">
              {errorMessage}
            </p>
          ) : (
            <div className="empty-state">
              <span className="empty-icon" aria-hidden="true">
                ↗
              </span>
              <p>
                Your account is ready. Saved-session storage and create, edit, and
                delete actions will be added next.
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
