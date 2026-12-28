import { useEffect, useState } from 'react';
import { PROJECTS } from '../data/projects';

export interface BrowserBookmark {
  id: string;
  title: string;
  url: string | null;
  embedUrl?: string;
  sourceUrl?: string;
  screenshot?: string;
  note: string;
  kind: 'live' | 'snapshot';
  embeddable: boolean;
}

const CUSTOM_EMBED_URLS: Record<string, string> = {
  codelens: 'https://codelens0.streamlit.app/?embed=true',
};

export const BROWSER_BOOKMARKS: BrowserBookmark[] = PROJECTS.map((project) => {
  const liveLink = project.links.find((l) => !l.href.includes('github.com') || l.href.includes('github.io'));
  const sourceLink = project.links.find((l) => l.href.includes('github.com') && !l.href.includes('github.io'));
  const embeddable = Boolean(liveLink);
  return {
    id: project.id,
    title: project.name,
    url: liveLink?.href ?? null,
    embedUrl: CUSTOM_EMBED_URLS[project.id] ?? liveLink?.href,
    sourceUrl: sourceLink?.href,
    screenshot: project.screenshot,
    note: project.caveat ?? project.role,
    kind: embeddable ? ('live' as const) : ('snapshot' as const),
    embeddable,
  };
});

const NEW_TAB_ID = '__newtab__';

interface BrowserTab {
  tabId: string;
  history: string[];
  historyIndex: number;
  mode: 'live' | 'info';
  reloadKey: number;
}

interface ProjectBrowserProps {
  requestedBookmarkId: string | null;
  requestNonce: number;
}

function getBookmark(id: string): BrowserBookmark | undefined {
  return BROWSER_BOOKMARKS.find((b) => b.id === id);
}

export function ProjectBrowser({ requestedBookmarkId, requestNonce }: ProjectBrowserProps) {
  const [tabs, setTabs] = useState<BrowserTab[]>([
    {
      tabId: 'tab-1',
      history: ['campusflow'],
      historyIndex: 0,
      mode: 'live',
      reloadKey: 0,
    },
    {
      tabId: 'tab-2',
      history: ['codemerge'],
      historyIndex: 0,
      mode: 'live',
      reloadKey: 0,
    },
  ]);
  const [activeTabId, setActiveTabId] = useState('tab-1');
  const [fullscreen, setFullscreen] = useState(false);
  const [iframeLoading, setIframeLoading] = useState(true);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const activeTab = tabs.find((t) => t.tabId === activeTabId) ?? tabs[0];
  const currentId = activeTab.history[activeTab.historyIndex];
  const currentBookmark = currentId === NEW_TAB_ID ? null : getBookmark(currentId) ?? null;

  // Open or focus a project tab whenever requested from the Projects section
  useEffect(() => {
    if (!requestedBookmarkId) return;
    const target = getBookmark(requestedBookmarkId);
    if (!target) return;

    setTabs((prev) => {
      const existing = prev.find((t) => t.history[t.historyIndex] === requestedBookmarkId);
      if (existing) {
        setActiveTabId(existing.tabId);
        return prev;
      }
      const nextTabId = `tab-${Date.now()}`;
      setActiveTabId(nextTabId);
      return [
        ...prev,
        {
          tabId: nextTabId,
          history: [requestedBookmarkId],
          historyIndex: 0,
          mode: target.embeddable ? 'live' : 'info',
          reloadKey: 0,
        },
      ];
    });
    setIframeLoading(target.embeddable);
  }, [requestedBookmarkId, requestNonce]);

  // Escape exits fullscreen mode
  useEffect(() => {
    if (!fullscreen) return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [fullscreen]);

  const navigateActiveTab = (bookmarkId: string) => {
    const bm = getBookmark(bookmarkId);
    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.tabId !== activeTab.tabId) return tab;
        const sliced = tab.history.slice(0, tab.historyIndex + 1);
        if (sliced[sliced.length - 1] === bookmarkId) return tab;
        return {
          ...tab,
          history: [...sliced, bookmarkId],
          historyIndex: sliced.length,
          mode: bm?.embeddable ? 'live' : 'info',
          reloadKey: tab.reloadKey + 1,
        };
      }),
    );
    setIframeLoading(Boolean(bm?.embeddable));
  };

  const openNewTab = () => {
    const id = `tab-${Date.now()}`;
    setTabs((prev) => [
      ...prev,
      {
        tabId: id,
        history: [NEW_TAB_ID],
        historyIndex: 0,
        mode: 'info',
        reloadKey: 0,
      },
    ]);
    setActiveTabId(id);
    setIframeLoading(false);
  };

  const closeTab = (tabId: string) => {
    setTabs((prev) => {
      if (prev.length === 1) {
        setActiveTabId(prev[0].tabId);
        return [
          {
            ...prev[0],
            history: [NEW_TAB_ID],
            historyIndex: 0,
            mode: 'info',
            reloadKey: 0,
          },
        ];
      }
      const idx = prev.findIndex((t) => t.tabId === tabId);
      const next = prev.filter((t) => t.tabId !== tabId);
      if (tabId === activeTabId) {
        const fallback = next[Math.max(0, idx - 1)] ?? next[0];
        setActiveTabId(fallback.tabId);
      }
      return next;
    });
  };

  const goBack = () => {
    if (activeTab.historyIndex <= 0) return;
    setTabs((prev) =>
      prev.map((tab) =>
        tab.tabId === activeTab.tabId
          ? { ...tab, historyIndex: tab.historyIndex - 1 }
          : tab,
      ),
    );
    setIframeLoading(true);
  };

  const goForward = () => {
    if (activeTab.historyIndex >= activeTab.history.length - 1) return;
    setTabs((prev) =>
      prev.map((tab) =>
        tab.tabId === activeTab.tabId
          ? { ...tab, historyIndex: tab.historyIndex + 1 }
          : tab,
      ),
    );
    setIframeLoading(true);
  };

  const reloadTab = () => {
    if (!currentBookmark?.url) return;
    setIframeLoading(true);
    setTabs((prev) =>
      prev.map((tab) =>
        tab.tabId === activeTab.tabId
          ? { ...tab, reloadKey: tab.reloadKey + 1, mode: 'live' }
          : tab,
      ),
    );
  };

  const toggleMode = (mode: 'live' | 'info') => {
    setTabs((prev) =>
      prev.map((tab) => (tab.tabId === activeTab.tabId ? { ...tab, mode } : tab)),
    );
    if (mode === 'live') setIframeLoading(true);
  };

  const copyAddress = async () => {
    if (!currentBookmark?.url) return;
    try {
      await navigator.clipboard.writeText(currentBookmark.url);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 1600);
    } catch {
      setCopiedUrl(false);
    }
  };

  const displayUrl = currentBookmark
    ? currentBookmark.url ?? `kk://notes/${currentBookmark.id}`
    : 'kk://new-tab';

  const canBack = activeTab.historyIndex > 0;
  const canForward = activeTab.historyIndex < activeTab.history.length - 1;
  const showLiveIframe = Boolean(currentBookmark?.embeddable && currentBookmark.url && activeTab.mode === 'live');

  return (
    <section id="browser" className="section">
      <div className="container">
        <h2 className="section-heading">Browse live</h2>
        <p className="section-sub">
          Click around my deployed sites right here inside a mini desktop browser — switch
          tabs, go back and forward, or pop any site out into a full tab.
        </p>

        <div className={`pc-browser ${fullscreen ? 'is-fullscreen' : ''}`}>
          {/* Top tab strip */}
          <div className="pc-tabbar">
            <div className="pc-window-dots" aria-hidden="true">
              <span className="pc-dot" />
              <span className="pc-dot" />
              <span className="pc-dot" />
            </div>

            <div className="pc-tabs" role="tablist" aria-label="Open project tabs">
              {tabs.map((tab) => {
                const bmId = tab.history[tab.historyIndex];
                const bm = bmId === NEW_TAB_ID ? null : getBookmark(bmId);
                const isActive = tab.tabId === activeTab.tabId;
                return (
                  <div
                    key={tab.tabId}
                    className={`pc-tab ${isActive ? 'is-active' : ''}`}
                    role="tab"
                    aria-selected={isActive}
                  >
                    <button
                      type="button"
                      className="pc-tab-select"
                      onClick={() => {
                        setActiveTabId(tab.tabId);
                        setIframeLoading(false);
                      }}
                    >
                      <span className="pc-tab-title">
                        {bm ? bm.title : 'New Tab'}
                      </span>
                    </button>
                    <button
                      type="button"
                      className="pc-tab-close"
                      aria-label={`Close ${bm ? bm.title : 'New Tab'}`}
                      onClick={() => closeTab(tab.tabId)}
                    >
                      ×
                    </button>
                  </div>
                );
              })}

              <button
                type="button"
                className="pc-newtab-btn"
                onClick={openNewTab}
                aria-label="Open new tab"
                title="New tab"
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="pc-max-btn"
              onClick={() => setFullscreen((prev) => !prev)}
              aria-label={fullscreen ? 'Exit fullscreen browser' : 'Expand browser'}
              title={fullscreen ? 'Restore (Esc)' : 'Expand'}
            >
              {fullscreen ? 'Restore' : 'Expand'}
            </button>
          </div>

          {/* Address & controls toolbar */}
          <div className="pc-toolbar">
            <div className="pc-nav-btns">
              <button
                type="button"
                className="pc-icon-btn"
                disabled={!canBack}
                onClick={goBack}
                aria-label="Back"
                title="Back"
              >
                ←
              </button>
              <button
                type="button"
                className="pc-icon-btn"
                disabled={!canForward}
                onClick={goForward}
                aria-label="Forward"
                title="Forward"
              >
                →
              </button>
              <button
                type="button"
                className="pc-icon-btn"
                disabled={!currentBookmark?.embeddable}
                onClick={reloadTab}
                aria-label="Reload"
                title="Reload"
              >
                ↻
              </button>
            </div>

            <div className="pc-omnibox">
              <span className="pc-lock" aria-hidden="true">
                {currentBookmark?.url ? '●' : '○'}
              </span>
              <span className="pc-url" title={displayUrl}>
                {displayUrl}
              </span>
              {currentBookmark?.url && (
                <button
                  type="button"
                  className="pc-copy-url"
                  onClick={() => void copyAddress()}
                >
                  {copiedUrl ? 'Copied' : 'Copy'}
                </button>
              )}
            </div>

            <div className="pc-toolbar-actions">
              {currentBookmark?.embeddable && (
                <div className="pc-mode-switch" role="group" aria-label="View mode">
                  <button
                    type="button"
                    className={activeTab.mode === 'live' ? 'is-active' : undefined}
                    onClick={() => toggleMode('live')}
                  >
                    Live
                  </button>
                  <button
                    type="button"
                    className={activeTab.mode === 'info' ? 'is-active' : undefined}
                    onClick={() => toggleMode('info')}
                  >
                    Info
                  </button>
                </div>
              )}

              {(currentBookmark?.url || currentBookmark?.sourceUrl) && (
                <a
                  className="pc-open-ext"
                  href={currentBookmark.url ?? currentBookmark.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open in new browser tab"
                >
                  ↗
                </a>
              )}
            </div>
          </div>

          {/* Bookmarks bar */}
          <div className="pc-bookmarks" role="navigation" aria-label="Project bookmarks">
            {BROWSER_BOOKMARKS.map((bm) => (
              <button
                key={bm.id}
                type="button"
                className={`pc-bookmark ${currentBookmark?.id === bm.id ? 'is-active' : ''}`}
                onClick={() => navigateActiveTab(bm.id)}
              >
                {bm.title}
              </button>
            ))}
          </div>

          {/* Loading progress hairline */}
          {showLiveIframe && iframeLoading && (
            <div className="pc-loading-bar" aria-hidden="true" />
          )}

          {/* Viewport */}
          <div className="pc-viewport">
            {!currentBookmark ? (
              <div className="pc-startpage">
                <h3 className="pc-start-title">Pick a project to open</h3>
                <p className="pc-start-sub">
                  Live sites open right inside this frame. CLI/repo-only projects open as a
                  clean snapshot card.
                </p>
                <div className="pc-start-grid">
                  {BROWSER_BOOKMARKS.map((bm) => (
                    <button
                      key={bm.id}
                      type="button"
                      className="pc-start-card"
                      onClick={() => navigateActiveTab(bm.id)}
                    >
                      <span className="pc-start-name">{bm.title}</span>
                      <span className="pc-start-meta">
                        {bm.embeddable ? 'Live site' : bm.url ? 'Snapshot (no iframe)' : 'Notes & repo'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : showLiveIframe ? (
              <>
                {iframeLoading && (
                  <div className="pc-loading-overlay">
                    Loading {currentBookmark.title}… (free-tier hosts may take a few seconds
                    to wake up)
                  </div>
                )}
                <iframe
                  key={`${activeTab.tabId}-${currentBookmark.id}-${activeTab.reloadKey}`}
                  src={currentBookmark.embedUrl ?? currentBookmark.url!}
                  title={currentBookmark.title}
                  className="pc-iframe"
                  loading="lazy"
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
                  onLoad={() => setIframeLoading(false)}
                />
              </>
            ) : (
              <div className="pc-infopage">
                {currentBookmark.screenshot && (
                  <img
                    src={currentBookmark.screenshot}
                    alt={`Screenshot of ${currentBookmark.title}`}
                    className="pc-info-shot"
                  />
                )}
                <div className="pc-info-copy">
                  <h3>{currentBookmark.title}</h3>
                  <p>{currentBookmark.note}</p>
                  <div className="preview-links">
                    {currentBookmark.embeddable && (
                      <button
                        type="button"
                        className="link"
                        onClick={() => toggleMode('live')}
                      >
                        Switch to live view →
                      </button>
                    )}
                    {currentBookmark.url && (
                      <a
                        className="link"
                        href={currentBookmark.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Open live site ↗
                      </a>
                    )}
                    {currentBookmark.sourceUrl && (
                      <a
                        className="link"
                        href={currentBookmark.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View source ↗
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
