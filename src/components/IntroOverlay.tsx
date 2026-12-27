import { useEffect, useState } from 'react';
import { PROFILE } from '../data/profile';

interface IntroOverlayProps {
  onDone: () => void;
}

const INTRO_DURATION_MS = 2850;

/**
 * Full-screen brand-style entrance played once per session (or via "Replay intro").
 * Locks scroll while visible, lifts smoothly into the homepage, and can always be
 * skipped with the button or Escape.
 */
export function IntroOverlay({ onDone }: IntroOverlayProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    const finishTimer = window.setTimeout(() => {
      setExiting(true);
    }, INTRO_DURATION_MS - 650);

    const unmountTimer = window.setTimeout(() => {
      document.documentElement.style.overflow = prevOverflow;
      onDone();
    }, INTRO_DURATION_MS);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        window.clearTimeout(finishTimer);
        window.clearTimeout(unmountTimer);
        setExiting(true);
        window.setTimeout(() => {
          document.documentElement.style.overflow = prevOverflow;
          onDone();
        }, 420);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(finishTimer);
      window.clearTimeout(unmountTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.documentElement.style.overflow = prevOverflow;
    };
  }, [onDone]);

  const handleSkip = () => {
    setExiting(true);
    window.setTimeout(() => {
      document.documentElement.style.overflow = '';
      onDone();
    }, 380);
  };

  return (
    <div
      className={`intro-curtain ${exiting ? 'is-exiting' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome intro"
    >
      <div className="intro-stage">
        <div className="intro-mask">
          <span className="intro-wordmark">{PROFILE.name}</span>
        </div>

        <span className="intro-rule" aria-hidden="true" />

        <div className="intro-mask">
          <span className="intro-tagline">
            B.Tech CSE (Data Science) · Building &amp; learning
          </span>
        </div>

        <div className="intro-progress-track" aria-hidden="true">
          <span className="intro-progress-bar" />
        </div>
      </div>

      <button type="button" className="intro-skip" onClick={handleSkip}>
        Skip intro →
      </button>
    </div>
  );
}
