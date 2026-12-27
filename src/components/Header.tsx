import { useEffect, useState } from 'react';
import { PROFILE } from '../data/profile';
import type { PaintDirection } from './ThemeTransition';

const NAV_ITEMS = [
  { href: '#work', label: 'Work' },
  { href: '#about', label: 'About' },
  { href: '#playground', label: 'Playground' },
  { href: '#now', label: 'Now' },
  { href: '#ask-kk', label: 'Ask KK' },
  { href: '#contact', label: 'Contact' },
];

type Scheme = 'light' | 'dark';

function getSystemScheme(): Scheme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getRenderedScheme(): Scheme {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta?.content === 'dark') return 'dark';
  if (meta?.content === 'light') return 'light';
  return getSystemScheme();
}

export function applyThemeScheme(target: Scheme) {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (!meta) return;

  const system = getSystemScheme();
  if (target === system) {
    try {
      localStorage.removeItem('color-scheme');
    } catch {
      // Ignore storage errors
    }
    meta.content = 'light dark';
  } else {
    try {
      localStorage.setItem('color-scheme', target);
    } catch {
      // Still apply theme even if storage is unavailable
    }
    meta.content = target;
  }
}

interface HeaderProps {
  onBrandSecret?: () => void;
  onStartThemePaint?: (direction: PaintDirection) => void;
}

export function Header({ onBrandSecret, onStartThemePaint }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [nameClicks, setNameClicks] = useState(0);
  const [activeSection, setActiveSection] = useState<string>('');

  // Highlight whichever section is currently in view
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const ids = NAV_ITEMS.map((item) => item.href.slice(1));
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== 'color-scheme') return;
      const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
      if (!meta) return;
      meta.content =
        event.newValue === 'light' || event.newValue === 'dark'
          ? event.newValue
          : 'light dark';
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toggleTheme = () => {
    const current = getRenderedScheme();
    const target: Scheme = current === 'dark' ? 'light' : 'dark';

    if (onStartThemePaint) {
      onStartThemePaint(target === 'dark' ? 'to-dark' : 'to-light');
    } else {
      applyThemeScheme(target);
    }
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a
          className="site-name"
          href="#top"
          onClick={() => {
            const next = nameClicks + 1;
            if (next >= 5) {
              setNameClicks(0);
              onBrandSecret?.();
            } else {
              setNameClicks(next);
            }
          }}
        >
          {PROFILE.name}
        </a>

        <nav className="nav-desktop" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={activeSection === item.href ? 'is-active' : undefined}
              aria-current={activeSection === item.href ? 'true' : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="theme-btn"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
          >
            <span className="theme-dot" aria-hidden="true" />
            <span className="theme-label-dark">Dark</span>
            <span className="theme-label-light">Light</span>
          </button>

          <button
            type="button"
            className="menu-btn"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>

      <nav
        id="mobile-nav"
        className={`nav-mobile ${menuOpen ? 'is-open' : ''}`}
        aria-label="Mobile"
      >
        <ul>
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <a href={item.href} onClick={() => setMenuOpen(false)}>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <span className="reading-progress" aria-hidden="true" />
    </header>
  );
}
