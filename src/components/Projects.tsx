import { useState, type KeyboardEvent, type MouseEvent } from 'react';
import { PROJECTS } from '../data/projects';
import { ImageLightbox } from './ImageLightbox';

interface ProjectsProps {
  onOpenInBrowser?: (projectId: string) => void;
}

export function Projects({ onOpenInBrowser }: ProjectsProps) {
  const [selectedId, setSelectedId] = useState(PROJECTS[0].id);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string; caption: string } | null>(
    null,
  );
  const active = PROJECTS.find((p) => p.id === selectedId) ?? PROJECTS[0];

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      const next = PROJECTS[(index + 1) % PROJECTS.length];
      setSelectedId(next.id);
      document.getElementById(`tab-${next.id}`)?.focus();
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const prev = PROJECTS[(index - 1 + PROJECTS.length) % PROJECTS.length];
      setSelectedId(prev.id);
      document.getElementById(`tab-${prev.id}`)?.focus();
    }
  };

  const handleSpotlightMove = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
  };

  return (
    <section id="work" className="section">
      <div className="container">
        <h2 className="section-heading">Selected work</h2>
        <p className="section-sub">
          Eight things I&apos;ve built or contributed to. Pick one to see what it looks like,
          what I actually worked on, and where it&apos;s still rough. Click any screenshot to
          expand it.
        </p>

        <div className="work-switcher">
          <div
            className="project-list"
            role="tablist"
            aria-label="Projects"
            aria-orientation="vertical"
          >
            {PROJECTS.map((project, index) => (
              <button
                key={project.id}
                id={`tab-${project.id}`}
                type="button"
                role="tab"
                className="project-item"
                aria-selected={project.id === active.id}
                aria-controls="project-panel"
                tabIndex={project.id === active.id ? 0 : -1}
                onClick={() => setSelectedId(project.id)}
                onKeyDown={(e) => handleKeyDown(e, index)}
              >
                <span className="project-item-name">{project.name}</span>
                <span className="project-item-note">{project.shortNote}</span>
              </button>
            ))}
          </div>

          <article
            key={active.id}
            id="project-panel"
            className="project-preview preview-swap"
            role="tabpanel"
            aria-labelledby={`tab-${active.id}`}
            aria-live="polite"
          >
            {onOpenInBrowser && (
              <div className="preview-top-bar">
                <span className="preview-try-text">Try it out in here itself!</span>
                <button
                  type="button"
                  className="btn btn-solid"
                  onClick={() => onOpenInBrowser(active.id)}
                >
                  Open in-browser
                </button>
              </div>
            )}

            {active.screenshot ? (
              <button
                type="button"
                className="preview-frame preview-frame--interactive spotlight-surface"
                onMouseMove={handleSpotlightMove}
                onClick={() =>
                  setLightbox({
                    src: active.screenshot!,
                    alt: active.screenshotAlt ?? `Screenshot of ${active.name}`,
                    caption: active.name,
                  })
                }
                aria-label={`Expand screenshot of ${active.name}`}
              >
                <img
                  src={active.screenshot}
                  alt={active.screenshotAlt ?? `Screenshot of ${active.name}`}
                  loading={active.id === 'codemerge' ? 'eager' : 'lazy'}
                />
                <span className="preview-expand-hint" aria-hidden="true">
                  Expand ⤢
                </span>
              </button>
            ) : active.codeSnippet ? (
              <div className="preview-code spotlight-surface" onMouseMove={handleSpotlightMove}>
                <div className="preview-code-head">{active.codeSnippet.label}</div>
                <pre>{active.codeSnippet.content}</pre>
              </div>
            ) : null}

            <div style={{ display: 'grid', gap: '0.75rem' }}>
              <h3 className="preview-title">{active.name}</h3>
              <p className="preview-desc">{active.description}</p>

              <div className="preview-details">
                <p>
                  <strong>Role:</strong> {active.role}
                </p>
                {active.caveat && <p className="preview-caveat">{active.caveat}</p>}
                <p className="preview-stack">{active.stack}</p>
              </div>

              <div className="preview-links">
                {active.links.map((link) => (
                  <a
                    key={link.href}
                    className="link"
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {link.label} ↗
                  </a>
                ))}
              </div>
            </div>
          </article>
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
