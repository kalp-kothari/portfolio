import { PROFILE } from '../data/profile';

interface FooterProps {
  onReplayIntro?: () => void;
}

export function Footer({ onReplayIntro }: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <span>© {new Date().getFullYear()} {PROFILE.name}</span>
        <div className="footer-actions">
          {onReplayIntro && (
            <button type="button" className="footer-replay" onClick={onReplayIntro}>
              Replay intro
            </button>
          )}
          <a className="link" href="#top">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
