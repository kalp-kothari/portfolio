import { useCallback, useEffect, useState } from 'react';
import { Header, applyThemeScheme, type FieldId } from './components/Header';
import { Hero } from './components/Hero';
import { Projects } from './components/Projects';
import { ProjectBrowser } from './components/ProjectBrowser';
import { About } from './components/About';
import { Playground } from './components/Playground';
import { Now } from './components/Now';
import { AskKK } from './components/AskKK';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { AskKkFloat } from './components/AskKkFloat';
import { EasterEgg } from './components/EasterEgg';
import { IntroOverlay } from './components/IntroOverlay';
import { ThemeTransition, type PaintDirection } from './components/ThemeTransition';

const FIRST_VISIT_KEY = 'kk-visited-session';

function readInitialField(): FieldId {
  const hash = window.location.hash.replace('#', '');
  if (hash === 'work' || hash === 'browser') return 'work';
  if (hash === 'playground') return 'playground';
  return 'home';
}

export function App() {
  const [activeField, setActiveField] = useState<FieldId>(readInitialField);
  const [showIntro, setShowIntro] = useState(false);
  const [introDoneClass, setIntroDoneClass] = useState(false);
  const [easterToast, setEasterToast] = useState<string | null>(null);
  const [paintDirection, setPaintDirection] = useState<PaintDirection | null>(null);
  const [browserRequest, setBrowserRequest] = useState<{ id: string | null; nonce: number }>({
    id: null,
    nonce: 0,
  });

  // Keep field synced with browser Back/Forward hash navigation
  useEffect(() => {
    const onHashChange = () => {
      setActiveField(readInitialField());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Play the full brand-style intro once per browser session (unless reduced motion)
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    try {
      if (!sessionStorage.getItem(FIRST_VISIT_KEY)) {
        sessionStorage.setItem(FIRST_VISIT_KEY, '1');
        setShowIntro(true);
      }
    } catch {
      setShowIntro(true);
    }
  }, []);

  const handleSelectField = useCallback((field: FieldId) => {
    setActiveField(field);
    window.location.hash = field;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleIntroDone = useCallback(() => {
    setShowIntro(false);
    setIntroDoneClass(true);
    window.setTimeout(() => setIntroDoneClass(false), 1200);
  }, []);

  const handleReplayIntro = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setShowIntro(true);
  }, []);

  const handleBrandSecret = useCallback(() => {
    setEasterToast('You found the quiet note. Thanks for clicking around.');
  }, []);

  const clearToast = useCallback(() => {
    setEasterToast(null);
  }, []);

  const handleStartThemePaint = useCallback((direction: PaintDirection) => {
    setPaintDirection((current) => current ?? direction);
  }, []);

  const handleApplyTheme = useCallback((target: 'light' | 'dark') => {
    applyThemeScheme(target);
  }, []);

  const handlePaintDone = useCallback(() => {
    setPaintDirection(null);
  }, []);

  const handleOpenInBrowser = useCallback((projectId: string) => {
    setBrowserRequest((prev) => ({ id: projectId, nonce: prev.nonce + 1 }));
    setActiveField('work');
    window.location.hash = 'work';
    window.requestAnimationFrame(() => {
      document.getElementById('browser')?.scrollIntoView({ behavior: 'smooth' });
    });
  }, []);

  return (
    <div className={introDoneClass ? 'is-first-visit' : undefined}>
      {showIntro && <IntroOverlay onDone={handleIntroDone} />}
      <ThemeTransition
        active={paintDirection}
        onApplyTheme={handleApplyTheme}
        onDone={handlePaintDone}
      />
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Header
        activeField={activeField}
        onSelectField={handleSelectField}
        onBrandSecret={handleBrandSecret}
        onStartThemePaint={handleStartThemePaint}
      />

      <main id="main-content" className="field-main" key={activeField}>
        {activeField === 'home' && (
          <div className="field-view">
            <Hero
              onGoWork={() => handleSelectField('work')}
              onGoPlayground={() => handleSelectField('playground')}
            />
            <About />
            <Now />
            <AskKK />
            <Contact />
          </div>
        )}

        {activeField === 'work' && (
          <div className="field-view">
            <Projects onOpenInBrowser={handleOpenInBrowser} />
            <ProjectBrowser
              requestedBookmarkId={browserRequest.id}
              requestNonce={browserRequest.nonce}
            />
          </div>
        )}

        {activeField === 'playground' && (
          <div className="field-view">
            <Playground />
          </div>
        )}
      </main>

      <Footer onReplayIntro={handleReplayIntro} />
      <AskKkFloat />
      <EasterEgg triggerToast={easterToast} onClearToast={clearToast} />
    </div>
  );
}
