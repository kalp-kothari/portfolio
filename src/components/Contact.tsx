import { useState } from 'react';
import { PROFILE } from '../data/profile';

export function Contact() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="contact" className="section">
      <div className="container">
        <div className="contact-layout">
          <h2 className="section-heading" style={{ marginBottom: 0 }}>
            Contact
          </h2>

          <div className="contact-links">
            <p style={{ color: 'var(--ink-2)', fontSize: '0.98rem', marginBottom: '0.4rem' }}>
              Email is usually the quickest way to reach me.
            </p>

            <div className="contact-row">
              <div>
                <span className="contact-meta">Email</span>
                <a className="link" href={`mailto:${PROFILE.email}`}>
                  {PROFILE.email}
                </a>
              </div>
              <button type="button" className="btn" onClick={() => void handleCopy()}>
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="contact-row">
              <div>
                <span className="contact-meta">GitHub</span>
                <a
                  className="link"
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  github.com/kalp-kothari ↗
                </a>
              </div>
            </div>

            <div className="contact-row">
              <div>
                <span className="contact-meta">LinkedIn</span>
                <a
                  className="link"
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  linkedin.com/in/kalp-k-124b60381 ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
