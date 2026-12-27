import { useCallback, useEffect, useState } from 'react';
import { Header, applyThemeScheme } from './components/Header';
import { Hero } from './components/Hero';
import { Projects } from './components/Projects';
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
import { useScrollReveal } from './hooks/useScrollReveal';

const FIRST_VISIT_KEY = 'kk-visited-session';

export function App() {
  const [showIntro, setShowIntro] = useState(false);
  const [introDoneClass, setIntroDoneClass] = useState(false);
  const [easterToast, setEasterToast] = useState<string | null>(null);
  const [paintDirection, setPaintDirection] = useState<PaintDirection | null>(null);

  useScrollReveal();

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
        onBrandSecret={handleBrandSecret}
        onStartThemePaint={handleStartThemePaint}
      />
      <main id="main-content">
        <Hero />
        <Projects />
        <About />
        <Playground />
        <Now />
        <AskKK />
        <Contact />
      </main>
      <Footer onReplayIntro={handleReplayIntro} />
      <AskKkFloat />
      <EasterEgg triggerToast={easterToast} onClearToast={clearToast} />
    </div>
  );
}
