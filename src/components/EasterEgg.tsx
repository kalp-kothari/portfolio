import { useEffect, useState } from 'react';

const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];

const FLECKS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${5 + ((i * 19) % 90)}%`,
  delay: `${(i % 6) * 90}ms`,
  size: `${4 + (i % 3) * 2}px`,
}));

interface EasterEggProps {
  triggerToast: string | null;
  onClearToast: () => void;
}

/**
 * Quiet, tasteful easter eggs:
 *  - DevTools console greeting
 *  - Konami code drops subtle muted gold/silver ink flecks
 *  - Header name click-count toast (passed in from Header)
 */
export function EasterEgg({ triggerToast, onClearToast }: EasterEggProps) {
  const [showFlecks, setShowFlecks] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Sync external toast triggers (e.g., clicking "Kalp Kothari" 5 times)
  useEffect(() => {
    if (!triggerToast) return;
    setToast(triggerToast);
    const t = window.setTimeout(() => {
      setToast(null);
      onClearToast();
    }, 3500);
    return () => window.clearTimeout(t);
  }, [triggerToast, onClearToast]);

  // One-time friendly console note
  useEffect(() => {
    console.info('Hey — thanks for peeking under the hood. (try ↑↑↓↓←→←→BA)');
  }, []);

  // Konami code listener
  useEffect(() => {
    let buffer: string[] = [];
    let fleckTimer: number | undefined;
    let toastTimer: number | undefined;

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      buffer = [...buffer, key].slice(-KONAMI.length);

      if (buffer.join(',') === KONAMI.join(',')) {
        buffer = [];
        setShowFlecks(true);
        setToast('Konami code still works in 2026.');
        fleckTimer = window.setTimeout(() => setShowFlecks(false), 2400);
        toastTimer = window.setTimeout(() => setToast(null), 3500);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (fleckTimer !== undefined) window.clearTimeout(fleckTimer);
      if (toastTimer !== undefined) window.clearTimeout(toastTimer);
    };
  }, []);

  return (
    <>
      {toast && (
        <div className="easter-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      {showFlecks && (
        <div className="ink-flecks" aria-hidden="true">
          {FLECKS.map((f) => (
            <span
              key={f.id}
              className="ink-fleck"
              style={{
                left: f.left,
                animationDelay: f.delay,
                width: f.size,
                height: f.size,
              }}
            />
          ))}
        </div>
      )}
    </>
  );
}
