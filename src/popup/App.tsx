// Lists open browser tabs as a read-only popup preview.
import { useEffect, useState } from 'react';
import './App.css';

type TabItem = {
  id: number;
  title: string;
  url?: string;
  favIconUrl?: string;
  active: boolean;
};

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
  const [tabs, setTabs] = useState<TabItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadTabs() {
      try {
        const openTabs = await chrome.tabs.query({});

        if (isMounted) {
          setTabs(
            openTabs
              .filter((tab): tab is chrome.tabs.Tab & { id: number } => tab.id !== undefined)
              .map((tab) => ({
                id: tab.id,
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
  }, []);

  return (
    <main className="popup">
      <header className="popup-header">
        <div className="brand-mark" aria-hidden="true">
          TV
        </div>
        <div className="brand-copy">
          <h1>TabVault</h1>
          <p>Your open tabs</p>
        </div>
        <span className="tab-count" aria-label={`${tabs.length} open tabs`}>
          {isLoading ? '…' : tabs.length}
        </span>
      </header>

      <section className="tab-section" aria-label="Currently open tabs">
        <div className="section-heading">
          <h2>OPEN TABS</h2>
          {!isLoading && !error && <span>{tabs.length} total</span>}
        </div>

        {isLoading && <p className="status-message">Loading open tabs…</p>}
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
        <span className="status-dot" aria-hidden="true" />
        Read-only preview · Nothing is saved
      </footer>
    </main>
  );
}
