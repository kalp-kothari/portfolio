import { useEffect, useState } from 'react';
import { PROFILE } from '../data/profile';
import type { PaintDirection } from './ThemeTransition';

export type FieldId = 'home' | 'work' | 'playground';

const FIELD_TABS: { id: FieldId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'work', label: 'Work & Browser' },
  { id: 'playground', label: 'Playground' },
];

type Scheme = 'light' | 'dark';
type ThemeMode = 'system' | 'light' | 'dark';

function getSystemScheme(): Scheme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getStoredMode(): ThemeMode {
  try {
    const saved = localStorage.getItem('color-scheme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'system';
}

function getRenderedScheme(): Scheme {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta?.content === 'dark') return 'dark';
  if (meta?.content === 'light') return 'light';
  return getSystemScheme();
}

export function applyThemeScheme(target: Scheme | 'system') {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (!meta) return;

  if (target === 'system') {
    try {
      localStorage.removeItem('color-scheme');
    } catch {
      // Ignore storage errors
    }
    meta.content = 'light dark';
    return;
  }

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
  activeField: FieldId;
  onSelectField: (field: FieldId) => void;
  onBrandSecret?: () => void;
  onStartThemePaint?: (direction: PaintDirection) => void;
}

export function Header({
  activeField,
  onSelectField,
  onBrandSecret,
  onStartThemePaint,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [nameClicks, setNameClicks] = useState(0);
  const [themeMode, setThemeMode] = useState<ThemeMode>(getStoredMode);
  const [systemScheme, setSystemScheme] = useState<Scheme>(getSystemScheme);

  // Stay synced with OS color-scheme changes and cross-tab localStorage updates
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onMediaChange = (event: MediaQueryListEvent) => {
      setSystemScheme(event.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', onMediaChange);

    const onStorage = (event: StorageEvent) => {
      if (event.key !== 'color-scheme') return;
      const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
      if (!meta) return;
      if (event.newValue === 'light' || event.newValue === 'dark') {
        meta.content = event.newValue;
        setThemeMode(event.newValue);
      } else {
        meta.content = 'light dark';
        setThemeMode('system');
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      mq.removeEventListener('change', onMediaChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const toggleTheme = () => {
    const current = getRenderedScheme();
    const target: Scheme = current === 'dark' ? 'light' : 'dark';
    setThemeMode(target === systemScheme ? 'system' : target);

    if (onStartThemePaint) {
      onStartThemePaint(target === 'dark' ? 'to-dark' : 'to-light');
    } else {
      applyThemeScheme(target);
    }
  };

  const syncToSystem = () => {
    const current = getRenderedScheme();
    setThemeMode('system');
    if (current !== systemScheme && onStartThemePaint) {
      applyThemeScheme('system');
      onStartThemePaint(systemScheme === 'dark' ? 'to-dark' : 'to-light');
    } else {
      applyThemeScheme('system');
    }
  };

  const handleFieldClick = (field: FieldId) => {
    onSelectField(field);
    setMenuOpen(false);
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <button
          type="button"
          className="site-name"
          onClick={() => {
            onSelectField('home');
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
        </button>

        <nav className="nav-desktop" aria-label="Portfolio sections">
          {FIELD_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`nav-tab-btn ${activeField === tab.id ? 'is-active' : ''}`}
              aria-current={activeField === tab.id ? 'page' : undefined}
              onClick={() => handleFieldClick(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="theme-btn"
            onClick={syncToSystem}
            aria-pressed={themeMode === 'system'}
            title={`Follow system theme (currently ${systemScheme})`}
          >
            <span>{themeMode === 'system' ? 'Auto ●' : 'Auto'}</span>
          </button>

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
          {FIELD_TABS.map((tab) => (
            <li key={tab.id}>
              <button
                type="button"
                className={`mobile-tab-btn ${activeField === tab.id ? 'is-active' : ''}`}
                aria-current={activeField === tab.id ? 'page' : undefined}
                onClick={() => handleFieldClick(tab.id)}
              >
                {tab.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <span className="reading-progress" aria-hidden="true" />
    </header>
  );
}
