// Displays the current window's tabs and saves them as a collection.
import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { AuthPanel } from './AuthPanel';
import './App.css';
import { getDashboardUrl, getSupabaseClient } from '../lib/supabase';
import type { SessionTab } from '../../supabase/database.types';

type TabItem = {
  id: number;
  index: number;
  title: string;
  url?: string;
  favIconUrl?: string;
  active: boolean;
};

function hasTabUrl(tab: TabItem): tab is TabItem & { url: string } {
  return typeof tab.url === 'string' && tab.url.length > 0;
}

function getSiteLabel(url?: string) {
  if (!url) {
    return 'Address unavailable';
  }

  try {
    const parsedUrl = new URL(url);
    return parsedUrl.hostname || parsedUrl.protocol.replace(':', '');
  } catch {
    return url;
  }
}

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [tabs, setTabs] = useState<TabItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [sessionTitle, setSessionTitle] = useState('Untitled session');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    let unsubscribe = () => {};

    async function initializeAuth() {
      try {
        const supabase = getSupabaseClient();
        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
          if (isMounted) {
            const nextUser = session?.user ?? null;
            setUser(nextUser);
            setAuthError(null);
            setIsAuthLoading(false);

            if (!nextUser) {
              setTabs([]);
              setIsLoading(false);
              setSaveError(null);
              setSaveNotice(null);
            } else {
              setIsLoading(true);
            }
          }
        });
        unsubscribe = () => subscription.unsubscribe();

        const { data, error: sessionError } = await supabase.auth.getSession();

        if (sessionError) {
          throw sessionError;
        }

        if (isMounted) {
          setUser(data.session?.user ?? null);
          setIsAuthLoading(false);
        }
      } catch (cause) {
        if (isMounted) {
          setAuthError(
            cause instanceof Error ? cause.message : 'Could not initialize authentication.',
          );
          setIsAuthLoading(false);
        }
      }
    }

    void initializeAuth();
    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user) {
      return;
    }

    let isMounted = true;

    async function loadTabs() {
      try {
        setError(null);
        const openTabs = await chrome.tabs.query({ currentWindow: true });

        if (isMounted) {
          setTabs(
            openTabs
              .filter((tab): tab is chrome.tabs.Tab & { id: number } => tab.id !== undefined)
              .map((tab) => ({
                id: tab.id,
                index: tab.index,
                title: tab.title?.trim() || tab.url || 'Untitled tab',
                url: tab.url,
                favIconUrl: tab.favIconUrl,
                active: tab.active,
              })),
          );
        }
      } catch (cause) {
        if (isMounted) {
          setError(cause instanceof Error ? cause.message : 'Could not read open tabs.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadTabs();
    return () => {
      isMounted = false;
    };
  }, [user]);

  async function handleSignOut() {
    setAuthError(null);
    setIsSigningOut(true);

    try {
      const { error: signOutError } = await getSupabaseClient().auth.signOut();

      if (signOutError) {
        throw signOutError;
      }
    } catch (cause) {
      setAuthError(
        cause instanceof Error ? cause.message : 'Could not sign out of TabVault.',
      );
    } finally {
      setIsSigningOut(false);
    }
  }

  async function handleSaveSession(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaveError(null);
    setSaveNotice(null);

    if (tabs.length === 0) {
      setSaveError('Open at least one tab before saving a collection.');
      return;
    }

    const tabsWithUrls = tabs.filter(hasTabUrl);
    if (tabsWithUrls.length !== tabs.length) {
      setSaveError(
        'At least one tab has no accessible address. Close that tab before saving so no URL is lost.',
      );
      return;
    }

    const title = sessionTitle.trim() || 'Untitled session';
    const sessionTabs: SessionTab[] = tabsWithUrls
      .slice()
      .sort((first, second) => first.index - second.index)
      .map((tab) => ({
        title: tab.title,
        url: tab.url,
        faviconUrl: tab.favIconUrl ?? null,
        index: tab.index,
      }));

    setIsSaving(true);
    try {
      const { data, error: insertError } = await getSupabaseClient()
        .from('sessions')
        .insert({ title, tabs: sessionTabs })
        .select('created_at')
        .single();

      if (insertError) {
        throw insertError;
      }

      const createdAt = new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(data.created_at));
      setSaveNotice(`Saved "${title}" on ${createdAt}.`);
    } catch (cause) {
      setSaveError(
        cause instanceof Error ? cause.message : 'Could not save this collection.',
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (isAuthLoading) {
    return (
      <main className="popup">
        <p className="status-message" role="status">
          Checking your account…
        </p>
      </main>
    );
  }

  if (!user) {
    return <AuthPanel initialError={authError} />;
  }

  return (
    <main className="popup">
      <header className="popup-header">
        <div className="brand-mark" aria-hidden="true">
          TV
        </div>
        <div className="brand-copy">
          <h1>TabVault</h1>
          <p className="signed-in-email">{user.email ?? 'Signed in'}</p>
        </div>
        <div className="header-actions">
          <span className="tab-count" aria-label={`${tabs.length} open tabs`}>
            {isLoading ? '…' : tabs.length}
          </span>
          <button
            className="sign-out-button"
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
          >
            {isSigningOut ? '…' : 'Sign out'}
          </button>
        </div>
      </header>

      <section className="tab-section" aria-label="Currently open tabs">
        <div className="section-heading">
          <h2>OPEN TABS</h2>
          {!isLoading && !error && <span>{tabs.length} total</span>}
        </div>

        <form className="save-form" onSubmit={handleSaveSession}>
          <label className="session-title-field">
            <span>Collection name</span>
            <input
              aria-label="Collection name"
              maxLength={120}
              onChange={(event) => setSessionTitle(event.currentTarget.value)}
              value={sessionTitle}
            />
          </label>
          <button
            className="save-session-button"
            type="submit"
            disabled={
              isLoading ||
              isSaving ||
              Boolean(error) ||
              tabs.length === 0 ||
              tabs.some((tab) => !hasTabUrl(tab))
            }
          >
            {isSaving ? 'Saving…' : 'Save collection'}
          </button>
        </form>

        {tabs.some((tab) => !hasTabUrl(tab)) && !isLoading && !error && (
          <p className="save-feedback save-error" role="alert">
            A tab has no accessible address. Close it before saving this collection.
          </p>
        )}
        {saveError && (
          <p className="save-feedback save-error" role="alert">
            {saveError}
          </p>
        )}
        {saveNotice && (
          <p className="save-feedback save-notice" role="status">
            {saveNotice}
          </p>
        )}
        {isLoading && <p className="status-message">Loading open tabs…</p>}
        {authError && <p className="status-message error-message">{authError}</p>}
        {error && <p className="status-message error-message">{error}</p>}
        {!isLoading && !error && tabs.length === 0 && (
          <p className="status-message">No open tabs found.</p>
        )}

        {!isLoading && !error && tabs.length > 0 && (
          <ul className="tab-list">
            {tabs.map((tab) => (
              <li className={`tab-row${tab.active ? ' is-active' : ''}`} key={tab.id}>
                <span className="favicon" aria-hidden="true">
                  <span className="favicon-fallback">{tab.title.charAt(0).toUpperCase()}</span>
                  {tab.favIconUrl && (
                    <img
                      src={tab.favIconUrl}
                      alt=""
                      onError={(event) => {
                        event.currentTarget.style.display = 'none';
                      }}
                    />
                  )}
                </span>
                <span className="tab-details">
                  <span className="tab-title">{tab.title}</span>
                  <span className="tab-site">{getSiteLabel(tab.url)}</span>
                </span>
                {tab.active && <span className="active-indicator">ACTIVE</span>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <footer className="popup-footer">
        <span className="footer-status">
          <span className="status-dot" aria-hidden="true" />
          Save tab collections to your dashboard
        </span>
        <a className="footer-dashboard-link" href={getDashboardUrl()} target="_blank" rel="noreferrer">
          Dashboard
        </a>
      </footer>
    </main>
  );
}
