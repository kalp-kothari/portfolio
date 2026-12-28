import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { PLAYGROUND_EXPERIMENTS } from '../data/projects';

// Minimum comfortable logical width so desktop-first games scale cleanly inside narrow widgets
const GAME_DESIGN_WIDTHS: Record<string, number> = {
  BYTEBOUND: 860,
  ConnectFour: 560,
};

export function Playground() {
  const [selectedName, setSelectedName] = useState(PLAYGROUND_EXPERIMENTS[0].name);
  const [reloadKey, setReloadKey] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [viewportSize, setViewportSize] = useState({ width: 960, height: 600 });

  const stageRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  const activeGame =
    PLAYGROUND_EXPERIMENTS.find((g) => g.name === selectedName) ??
    PLAYGROUND_EXPERIMENTS[0];

  // Track exact container dimensions so the game scales to fit the widget cleanly
  useEffect(() => {
    const el = viewportRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setViewportSize({ width: rect.width, height: rect.height });
      }
    };
    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fullscreen, selectedName]);

  // Keep fullscreen state synced with native browser Fullscreen API + Escape key
  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement && fullscreen) {
        setFullscreen(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && fullscreen) {
        if (document.fullscreenElement) {
          void document.exitFullscreen().catch(() => {});
        }
        setFullscreen(false);
      }
    };

    document.addEventListener('fullscreenchange', onFullscreenChange);
    window.addEventListener('keydown', onKeyDown);

    const prevOverflow = document.documentElement.style.overflow;
    if (fullscreen) {
      document.documentElement.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      window.removeEventListener('keydown', onKeyDown);
      document.documentElement.style.overflow = prevOverflow;
    };
  }, [fullscreen]);

  const toggleFullscreen = async () => {
    if (!fullscreen) {
      setFullscreen(true);
      const el = stageRef.current;
      if (el && el.requestFullscreen) {
        try {
          await el.requestFullscreen();
        } catch {
          // CSS fixed portal fallback already covers 100vw x 100dvh cleanly
        }
      }
    } else {
      if (document.fullscreenElement) {
        try {
          await document.exitFullscreen();
        } catch {
          // Ignore exit errors
        }
      }
      setFullscreen(false);
    }
  };

  const selectGame = (name: string) => {
    if (name === selectedName) return;
    setSelectedName(name);
    setLoading(true);
  };

  // Compute responsive scale so narrow mobile viewports show the entire game with no clipping
  const designWidth = GAME_DESIGN_WIDTHS[activeGame.name] ?? 720;
  const needsScale = viewportSize.width < designWidth;
  const scale = needsScale ? viewportSize.width / designWidth : 1;
  const iframeWidth = needsScale ? designWidth : viewportSize.width;
  const iframeHeight = needsScale ? viewportSize.height / scale : viewportSize.height;

  const stageMarkup = (
    <div
      ref={stageRef}
      className={`game-stage ${fullscreen ? 'is-fullscreen' : ''}`}
      role={fullscreen ? 'dialog' : undefined}
      aria-modal={fullscreen ? 'true' : undefined}
      aria-label={`${activeGame.name} playable window`}
    >
      <div className="game-stage-bar">
        <div className="game-stage-meta">
          <strong>{activeGame.name}</strong>
          <span className="game-stage-note">{activeGame.note}</span>
        </div>

        <div className="game-stage-actions">
          <button
            type="button"
            className="pc-max-btn"
            style={{ marginBottom: 0 }}
            onClick={() => {
              setLoading(true);
              setReloadKey((k) => k + 1);
            }}
          >
            Restart
          </button>
          <button
            type="button"
            className="pc-max-btn"
            style={{ marginBottom: 0 }}
            onClick={() => void toggleFullscreen()}
          >
            {fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          </button>
          <a
            className="pc-open-ext"
            href={activeGame.href}
            target="_blank"
            rel="noopener noreferrer"
            title="Open game in new tab"
          >
            ↗
          </a>
        </div>
      </div>

      <div ref={viewportRef} className="game-stage-viewport">
        {loading && (
          <div className="pc-loading-overlay">Loading {activeGame.name}…</div>
        )}
        <div
          className="game-scale-box"
          style={
            needsScale
              ? {
                  width: `${iframeWidth}px`,
                  height: `${iframeHeight}px`,
                  transform: `scale(${scale})`,
                  transformOrigin: 'top left',
                }
              : {
                  width: '100%',
                  height: '100%',
                }
          }
        >
          <iframe
            key={`${activeGame.name}-${reloadKey}`}
            src={activeGame.href}
            title={`Play ${activeGame.name}`}
            className="game-iframe"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            allow="autoplay; fullscreen"
            onLoad={() => setLoading(false)}
          />
        </div>
      </div>
    </div>
  );

  return (
    <section id="playground" className="section field-section playground-field">
      <div className="playground-shell">
        <div className="playground-header">
          <div>
            <h1 className="section-heading" style={{ marginBottom: '0.25rem' }}>
              Playable playground
            </h1>
            <p className="section-sub" style={{ marginBottom: 0 }}>
              Pick a game and play it right here inside the portfolio.
            </p>
          </div>

          <div className="game-switcher" role="tablist" aria-label="Playable games">
            {PLAYGROUND_EXPERIMENTS.map((game) => (
              <button
                key={game.name}
                type="button"
                role="tab"
                aria-selected={game.name === activeGame.name}
                className={`btn ${game.name === activeGame.name ? 'btn-solid' : ''}`}
                onClick={() => selectGame(game.name)}
              >
                {game.name}
              </button>
            ))}
          </div>
        </div>

        {/* Render directly into <body> when fullscreen so no ancestor transform can trap it */}
        {fullscreen ? createPortal(stageMarkup, document.body) : stageMarkup}
      </div>
    </section>
  );
}
