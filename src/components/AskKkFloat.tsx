import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  formatSourceLabel,
  isAskKkConfigured,
  queryAskKk,
  type AskKkSource,
} from '../services/askKkClient';

interface NoteEntry {
  id: number;
  kind: 'question' | 'answer' | 'error' | 'unconfigured';
  text: string;
  grounded?: boolean;
  sources?: AskKkSource[];
}

const QUICK_PROMPTS = [
  'What did Kalp build for CodeMerge?',
  'Which projects use Stripe sandbox?',
  'Tell me about ExpenseSplitter / Opusol.',
];

const NUDGE_INTERVAL_MS = 25_000;
const NUDGE_DURATION_MS = 2_500;

export function AskKkFloat() {
  const configured = isAskKkConfigured();
  const [open, setOpen] = useState(false);
  const [nudgeVisible, setNudgeVisible] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [entries, setEntries] = useState<NoteEntry[]>([]);

  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Pop out the "Ask KK" paper-slip label for 2.5s every 25s while closed
  useEffect(() => {
    if (open) {
      setNudgeVisible(false);
      return;
    }

    let hideTimer: number | undefined;
    const interval = window.setInterval(() => {
      setNudgeVisible(true);
      hideTimer = window.setTimeout(() => {
        setNudgeVisible(false);
      }, NUDGE_DURATION_MS);
    }, NUDGE_INTERVAL_MS);

    return () => {
      window.clearInterval(interval);
      if (hideTimer !== undefined) window.clearTimeout(hideTimer);
    };
  }, [open]);

  // Focus input when opening; close on Escape and return focus
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        launcherRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  // Keep latest note entry visible
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries, loading]);

  const ask = async (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed || loading) return;

    const id = Date.now();
    setInput('');
    setEntries((prev) => [...prev, { id, kind: 'question', text: trimmed }]);
    setLoading(true);

    const result = await queryAskKk(trimmed);
    setEntries((prev) => [
      ...prev,
      {
        id: id + 1,
        kind:
          result.kind === 'ok'
            ? 'answer'
            : result.kind === 'unconfigured'
              ? 'unconfigured'
              : 'error',
        text: result.message,
        grounded: result.grounded,
        sources: result.sources,
      },
    ]);
    setLoading(false);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void ask(input);
  };

  return (
    <div className="ask-float">
      {open && (
        <section
          id="ask-kk-note"
          className="note-card"
          aria-label="Ask KK scratchpad"
        >
          <header className="note-head">
            <div className="note-identity">
              <img
                src="/ask-kk-avatar.jpg"
                alt=""
                className="note-avatar"
                width={32}
                height={32}
              />
              <div>
                <h2 className="note-title">Ask KK</h2>
                <p className="note-sub">
                  {configured ? 'Notes & Q&A' : 'Notes & Q&A · offline'}
                </p>
              </div>
            </div>

            <button
              type="button"
              className="note-close"
              onClick={() => {
                setOpen(false);
                launcherRef.current?.focus();
              }}
              aria-label="Close Ask KK"
            >
              ×
            </button>
          </header>

          <div
            ref={scrollRef}
            className="note-body"
            role="log"
            aria-live="polite"
            aria-label="Ask KK notes"
          >
            {entries.length === 0 ? (
              <div className="note-empty">
                <p>
                  Jot a question about my projects, what I built, or where something is
                  still a prototype.
                </p>
                {!configured && (
                  <p className="note-disclaimer">
                    The backend isn&apos;t connected yet, so replies stay honest — no
                    faked AI answers.
                  </p>
                )}
                <div className="note-prompts">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      className="note-prompt"
                      onClick={() => {
                        setInput(prompt);
                        inputRef.current?.focus();
                      }}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              entries.map((entry) => (
                <div key={entry.id} className={`note-entry note-entry--${entry.kind}`}>
                  {entry.kind === 'question' && (
                    <span className="note-label">Asked</span>
                  )}
                  {entry.kind === 'unconfigured' && (
                    <span className="note-label">Not connected</span>
                  )}
                  {entry.kind === 'error' && (
                    <span className="note-label">Request error</span>
                  )}
                  {entry.kind === 'answer' && (
                    <span className="note-label">
                      {entry.grounded ? 'From notes' : 'Fallback'}
                    </span>
                  )}
                  <p className="note-text">{entry.text}</p>
                  {entry.sources && entry.sources.length > 0 && (
                    <div className="note-sources" aria-label="Sources">
                      {entry.sources.map((src, idx) => (
                        <span
                          key={`${src.source}-${src.section}-${idx}`}
                          style={{ color: 'var(--ink-3)' }}
                        >
                          {formatSourceLabel(src)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <form className="note-form" onSubmit={handleSubmit}>
            <label htmlFor="ask-kk-float-input" className="sr-only">
              Write a question for Ask KK
            </label>
            <input
              ref={inputRef}
              id="ask-kk-float-input"
              type="text"
              className="note-input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              minLength={3}
              maxLength={1000}
              placeholder="Write a question..."
            />
            <button
              type="submit"
              className="note-send"
              disabled={loading || input.trim().length < 3}
            >
              {loading ? '…' : 'Ask'}
            </button>
          </form>
        </section>
      )}

      <div className={`float-launcher-wrap ${nudgeVisible && !open ? 'is-nudging' : ''}`}>
        <span
          className={`float-nudge ${nudgeVisible && !open ? 'is-visible' : ''}`}
          aria-hidden="true"
        >
          Ask KK
        </span>

        <button
          ref={launcherRef}
          type="button"
          className="float-avatar-btn"
          aria-expanded={open}
          aria-controls="ask-kk-note"
          aria-label={open ? 'Close Ask KK' : 'Open Ask KK'}
          onClick={() => setOpen((prev) => !prev)}
        >
          <img
            src="/ask-kk-avatar.jpg"
            alt=""
            width={58}
            height={58}
          />
        </button>
      </div>
    </div>
  );
}
