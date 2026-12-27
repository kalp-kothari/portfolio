import { useState, type FormEvent } from 'react';
import {
  formatSourceLabel,
  isAskKkConfigured,
  queryAskKk,
  type AskKkSource,
} from '../services/askKkClient';

interface Entry {
  id: number;
  who: 'user' | 'assistant' | 'error' | 'unconfigured';
  text: string;
  grounded?: boolean;
  sources?: AskKkSource[];
}

const PROMPTS = [
  'What did Kalp build for CodeMerge V2.0?',
  'Which projects use Stripe sandbox?',
  'What was his role in ExpenseSplitter / Opusol?',
];

export function AskKK() {
  const configured = isAskKkConfigured();
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || loading) return;

    const id = Date.now();
    setQuestion('');
    setEntries((prev) => [...prev, { id, who: 'user', text: trimmed }]);
    setLoading(true);

    const result = await queryAskKk(trimmed);
    setEntries((prev) => [
      ...prev,
      {
        id: id + 1,
        who:
          result.kind === 'ok'
            ? 'assistant'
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

  return (
    <section id="ask-kk" className="section">
      <div className="container">
        <div className="contact-layout">
          <div>
            <h2 className="section-heading" style={{ marginBottom: '0.4rem' }}>
              Ask KK
            </h2>
            <p className="now-date">
              {configured ? 'Connected to live API' : 'Backend not connected yet'}
            </p>
          </div>

          <div className="ask-wrap">
            <p style={{ color: 'var(--ink-2)', fontSize: '0.97rem' }}>
              This will eventually answer questions from my curated project notes, cite
              sources, and say when it doesn&apos;t know.{' '}
              {!configured &&
                'Right now no backend endpoint is wired up, so it will not invent answers.'}
            </p>

            <form className="ask-form" onSubmit={(e) => void handleSubmit(e)}>
              <label htmlFor="ask-kk-input" className="sr-only">
                Ask a question about Kalp&apos;s projects
              </label>
              <input
                id="ask-kk-input"
                type="text"
                className="ask-input"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                minLength={3}
                maxLength={1000}
                placeholder="Ask about a project or what I worked on..."
              />
              <button
                type="submit"
                className="btn btn-solid"
                disabled={loading || question.trim().length < 3}
              >
                {loading ? 'Checking…' : 'Ask'}
              </button>
            </form>

            <div className="ask-suggestions">
              <span>Try:</span>
              {PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="ask-chip"
                  onClick={() => setQuestion(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>

            {entries.length > 0 && (
              <div className="ask-thread" role="log" aria-live="polite">
                {entries.map((entry) => (
                  <div key={entry.id} className="ask-msg">
                    <span className="ask-who">
                      {entry.who === 'user'
                        ? 'You'
                        : entry.who === 'assistant'
                          ? entry.grounded
                            ? 'Ask KK'
                            : 'Ask KK · fallback'
                          : entry.who === 'unconfigured'
                            ? 'Not connected'
                            : 'Request error'}
                    </span>
                    <p className={`ask-body ${entry.who === 'user' ? 'is-user' : ''}`}>
                      {entry.text}
                    </p>
                    {entry.sources && entry.sources.length > 0 && (
                      <div className="ask-sources" aria-label="Sources">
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
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
