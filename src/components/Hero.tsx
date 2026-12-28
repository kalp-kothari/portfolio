import { useEffect, useRef, useState } from 'react';

interface HeroProps {
  onGoWork?: () => void;
  onGoPlayground?: () => void;
}

export function Hero({ onGoWork, onGoPlayground }: HeroProps) {
  const [taps, setTaps] = useState(0);
  const [unhinged, setUnhinged] = useState(false);
  const resetTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    // Preload the secret image so the 20th tap swap is instantaneous
    const img = new Image();
    img.src = '/kalp-sketch-unhinged.jpg';

    return () => {
      if (resetTimerRef.current !== undefined) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handlePortraitTap = () => {
    if (unhinged) return;

    const next = taps + 1;
    if (next >= 20) {
      setTaps(0);
      setUnhinged(true);
      resetTimerRef.current = window.setTimeout(() => {
        setUnhinged(false);
      }, 3600);
    } else {
      setTaps(next);
    }
  };

  const shakeClass =
    unhinged
      ? ''
      : taps >= 15
        ? 'is-shaking-violent'
        : taps >= 10
          ? 'is-shaking-hard'
          : '';

  return (
    <section id="top" className="intro">
      <div className="container intro-grid">
        <div className="intro-content">
          <h1 className="intro-title">Hi, I&apos;m Kalp.</h1>
          <p className="intro-copy">
            I&apos;m a second-year Computer Science (Data Science) student at SRMIST. I
            learn by building software across frontend, backend, and AI — picking up
            whatever a project needs — and figuring out why things break.
          </p>

          <div className="intro-links">
            <button
              type="button"
              className="btn btn-solid"
              onClick={() => onGoWork?.()}
            >
              Work &amp; Browser →
            </button>
            <button
              type="button"
              className="link"
              onClick={() => onGoPlayground?.()}
            >
              Playground →
            </button>
            <a className="link" href="#contact">
              Contact ↓
            </a>
          </div>

          <p className="intro-lately">
            <strong>Lately:</strong> refining this portfolio, playing around with
            interactive experiments, and improving Ask KK over my project notes.
          </p>
        </div>

        <figure className={`intro-portrait ${shakeClass}`} aria-label="Sketch portrait of Kalp Kothari">
          <button
            type="button"
            className="intro-portrait-btn"
            onClick={handlePortraitTap}
            aria-label="Sketch portrait of Kalp Kothari"
          >
            <img
              src={unhinged ? '/kalp-sketch-unhinged.jpg' : '/kalp-sketch.jpg'}
              alt={
                unhinged
                  ? 'A chaotic sketch portrait of Kalp Kothari after too many taps'
                  : 'Roughed-up ink sketch portrait of Kalp Kothari wearing headphones'
              }
              width={240}
              height={280}
              draggable={false}
            />
          </button>
        </figure>
      </div>
    </section>
  );
}
