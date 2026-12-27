import { useEffect, useState } from 'react';

export type PaintDirection = 'to-dark' | 'to-light';

interface ThemeTransitionProps {
  active: PaintDirection | null;
  onApplyTheme: (target: 'light' | 'dark') => void;
  onDone: () => void;
}

/**
 * Dual-corner spilled-water wave transition (~2.65s total):
 * Two organic waves surge from opposite corners, meet across the center,
 * hold comfortably so the text can be read, then dissolve into the new theme.
 *  - light -> dark: top-left & bottom-right (#121212 + #BB86FC/#03DAC6 rim)
 *  - dark -> light: bottom-left & top-right (#FFFFFF + #E0FFFF/#AFEEEE rim)
 */
export function ThemeTransition({ active, onApplyTheme, onDone }: ThemeTransitionProps) {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!active) {
      setFading(false);
      return;
    }

    const target = active === 'to-dark' ? 'dark' : 'light';
    // Swap the underlying color-scheme once both waves meet & cover the screen
    const swapTimer = window.setTimeout(() => {
      onApplyTheme(target);
    }, 960);

    // Hold long enough (~1.15s after merging) so the user can comfortably read
    const fadeTimer = window.setTimeout(() => {
      setFading(true);
    }, 2120);

    const doneTimer = window.setTimeout(() => {
      setFading(false);
      onDone();
    }, 2640);

    return () => {
      window.clearTimeout(swapTimer);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [active, onApplyTheme, onDone]);

  if (!active) return null;

  const isToDark = active === 'to-dark';

  return (
    <div
      className={`water-overlay ${isToDark ? 'water-overlay--dark' : 'water-overlay--light'} ${
        fading ? 'is-fading' : ''
      }`}
      aria-live="polite"
    >
      {/* Two opposing liquid waves that rush out from opposite corners and meet in the center */}
      <span className="water-wave water-wave--a" aria-hidden="true" />
      <span className="water-wave water-wave--b" aria-hidden="true" />
      <span className="water-sheen water-sheen--a" aria-hidden="true" />
      <span className="water-sheen water-sheen--b" aria-hidden="true" />

      <div className="paint-message">
        <span className="paint-line">
          {isToDark ? 'i love your kind' : 'I HATE YOUR KIND'}
        </span>
        <span className="paint-sub">
          {isToDark ? '[(my kind)]' : '[ THIS HURTS MY EYESSS!!! ]'}
        </span>
      </div>
    </div>
  );
}
