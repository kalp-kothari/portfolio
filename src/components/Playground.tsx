import { useState, type MouseEvent } from 'react';
import { PLAYGROUND_EXPERIMENTS } from '../data/projects';
import { ImageLightbox } from './ImageLightbox';

export function Playground() {
  const [featured, ...others] = PLAYGROUND_EXPERIMENTS;
  const [lightbox, setLightbox] = useState<{ src: string; alt: string; caption: string } | null>(
    null,
  );

  const handleSpotlightMove = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
  };

  return (
    <section id="playground" className="section">
      <div className="container">
        <h2 className="section-heading">Playground</h2>
        <p className="section-sub">
          Smaller weekend experiments that didn&apos;t need a big plan — interactive games
          coming here next.
        </p>

        <div className="playground-feature">
          {featured.screenshot && (
            <button
              type="button"
              className="experiment-shot preview-frame--interactive spotlight-surface"
              onMouseMove={handleSpotlightMove}
              onClick={() =>
                setLightbox({
                  src: featured.screenshot!,
                  alt: featured.screenshotAlt ?? featured.name,
                  caption: featured.name,
                })
              }
              aria-label={`Expand screenshot of ${featured.name}`}
            >
              <img
                src={featured.screenshot}
                alt={featured.screenshotAlt ?? featured.name}
                loading="lazy"
              />
              <span className="preview-expand-hint" aria-hidden="true">
                Expand ⤢
              </span>
            </button>
          )}

          <div className="experiment-card">
            <h3 style={{ fontSize: '1.55rem' }}>{featured.name}</h3>
            <p>{featured.note}</p>
            <div>
              <a
                className="link"
                href={featured.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                View source ↗
              </a>
            </div>
          </div>
        </div>

        <div className="playground-pair">
          {others.map((item) => (
            <article key={item.name} className="experiment-card experiment-card--hover">
              {item.screenshot && (
                <button
                  type="button"
                  className="experiment-shot preview-frame--interactive spotlight-surface"
                  onMouseMove={handleSpotlightMove}
                  onClick={() =>
                    setLightbox({
                      src: item.screenshot!,
                      alt: item.screenshotAlt ?? item.name,
                      caption: item.name,
                    })
                  }
                  aria-label={`Expand screenshot of ${item.name}`}
                >
                  <img
                    src={item.screenshot}
                    alt={item.screenshotAlt ?? item.name}
                    loading="lazy"
                  />
                  <span className="preview-expand-hint" aria-hidden="true">
                    Expand ⤢
                  </span>
                </button>
              )}
              <h3>{item.name}</h3>
              <p>{item.note}</p>
              <div>
                <a
                  className="link"
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open live ↗
                </a>
              </div>
            </article>
          ))}
        </div>

        <div className="arcade-slot" aria-label="Upcoming interactive games area">
          <span className="arcade-slot-title">Playable mini-games</span>
          <p className="arcade-slot-note">
            Reserved space for small, playable browser games built directly into this page
            — dropping in next.
          </p>
        </div>
      </div>

      <ImageLightbox
        src={lightbox?.src ?? null}
        alt={lightbox?.alt ?? ''}
        caption={lightbox?.caption}
        onClose={() => setLightbox(null)}
      />
    </section>
  );
}
