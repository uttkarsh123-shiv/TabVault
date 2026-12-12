"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseClient } from "@/lib/supabase/client";
import type { SavedSession } from "../../../supabase/database.types";

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Could not complete the request.";
}

function formatCreatedAt(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function getSafeExternalUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

export default function DashboardPage() {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [sessions, setSessions] = useState<SavedSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadAccount() {
      try {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase.auth.getUser();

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

        const { data: sessionData, error: sessionsError } = await supabase
          .from("sessions")
          .select("id, user_id, title, created_at, tabs")
          .eq("user_id", data.user.id)
          .order("created_at", { ascending: false });

        if (sessionsError) {
          throw sessionsError;
        }

        if (!isMounted) {
          return;
        }

        setSessions(sessionData);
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
        Loading your saved sessions…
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
          ) : sessions.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon" aria-hidden="true">
                ↗
              </span>
              <p>
                No saved sessions yet. Open the TabVault extension, name your
                current window, and save it to see the collection here.
              </p>
            </div>
          ) : (
            <div className="session-list">
              {sessions.map((session) => (
                <article className="saved-session" key={session.id}>
                  <header className="saved-session-header">
                    <div className="saved-session-heading">
                      <h3>{session.title}</h3>
                      <time dateTime={session.created_at}>
                        {formatCreatedAt(session.created_at)}
                      </time>
                    </div>
                    <span className="saved-session-count">
                      {session.tabs.length} {session.tabs.length === 1 ? "tab" : "tabs"}
                    </span>
                  </header>
                  <ul className="saved-tab-list">
                    {session.tabs.map((tab) => {
                      const safeUrl = getSafeExternalUrl(tab.url);

                      return (
                        <li className="saved-tab" key={`${tab.index}-${tab.url}`}>
                          <span className="saved-favicon" aria-hidden="true">
                            <span>{tab.title.charAt(0).toUpperCase()}</span>
                            {tab.faviconUrl && (
                              <Image
                                src={tab.faviconUrl}
                                alt=""
                                width={16}
                                height={16}
                                unoptimized
                                onError={(event) => {
                                  event.currentTarget.style.display = "none";
                                }}
                              />
                            )}
                          </span>
                          <span className="saved-tab-details">
                            <span className="saved-tab-title">{tab.title}</span>
                            {safeUrl ? (
                              <a
                                className="saved-tab-url"
                                href={safeUrl}
                                target="_blank"
                                rel="noreferrer"
                              >
                                {tab.url}
                              </a>
                            ) : (
                              <span className="saved-tab-url">{tab.url}</span>
                            )}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
