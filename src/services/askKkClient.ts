/**
 * Frontend client for the Ask KK RAG API (FastAPI v0.3.0).
 *
 * Configure VITE_ASK_KK_API_URL with either:
 *   - the API base URL (e.g., https://ask-kk.example.com)
 *   - or the full /ask endpoint (e.g., https://ask-kk.example.com/ask)
 *
 * Public endpoints used here:
 *   - GET  /health -> { status: string, indexed_chunks: number }
 *   - POST /ask    -> { answer: string, sources: AskKkSource[], grounded: boolean }
 *
 * Note: /retrieve is intentionally NOT called from the public frontend.
 * No mock or hardcoded AI answers live in this module.
 */

export interface AskKkSource {
  source: string;
  project_id: string | null;
  section: string;
}

export interface AskKkRequest {
  question: string;
  top_k?: number;
}

export interface AskKkResponse {
  answer: string;
  sources: AskKkSource[];
  grounded: boolean;
}

export interface AskKkHealthResponse {
  status: string;
  indexed_chunks: number;
}

export interface AskKkResult {
  kind: 'unconfigured' | 'ok' | 'error';
  message: string;
  sources?: AskKkSource[];
  grounded?: boolean;
  statusCode?: number;
}

const MIN_QUESTION_LENGTH = 3;
const MAX_QUESTION_LENGTH = 1000;

const DEFAULT_API_URL = 'https://askk-3nts.onrender.com';

const RAW_API_URL = (import.meta.env.VITE_ASK_KK_API_URL ?? DEFAULT_API_URL)
  .trim()
  .replace(/\/+$/, '');

function getAskEndpoint(): string {
  if (!RAW_API_URL) return '';
  return RAW_API_URL.endsWith('/ask') ? RAW_API_URL : `${RAW_API_URL}/ask`;
}

function getHealthEndpoint(): string {
  if (!RAW_API_URL) return '';
  const base = RAW_API_URL.endsWith('/ask')
    ? RAW_API_URL.slice(0, -'/ask'.length)
    : RAW_API_URL;
  return `${base}/health`;
}

export function isAskKkConfigured(): boolean {
  return RAW_API_URL.length > 0;
}

export function formatSourceLabel(src: AskKkSource): string {
  const cleanFile = src.source.replace(/\.md$/i, '');
  return src.section ? `${cleanFile} · ${src.section}` : cleanFile;
}

function mapHttpError(status: number): string {
  switch (status) {
    case 422:
      return `Please enter a question between ${MIN_QUESTION_LENGTH} and ${MAX_QUESTION_LENGTH} characters.`;
    case 429:
      return 'The language model rate limit was hit. Please wait a moment and try again.';
    case 502:
      return 'The upstream language model service returned an error. Please try again shortly.';
    case 503:
      return 'Ask KK is temporarily unavailable because the backend LLM configuration is missing.';
    case 504:
      return 'The upstream language model request timed out. Please try again.';
    case 500:
      return 'Ask KK ran into an unexpected server error while processing your question.';
    default:
      return `Backend returned HTTP ${status}. Ask KK could not retrieve an answer right now.`;
  }
}

export async function checkAskKkHealth(): Promise<AskKkHealthResponse | null> {
  const endpoint = getHealthEndpoint();
  if (!endpoint) return null;

  try {
    const response = await fetch(endpoint, { method: 'GET' });
    if (!response.ok) return null;
    const data = (await response.json()) as Partial<AskKkHealthResponse>;
    if (typeof data.status === 'string' && typeof data.indexed_chunks === 'number') {
      return { status: data.status, indexed_chunks: data.indexed_chunks };
    }
    return null;
  } catch {
    return null;
  }
}

export async function queryAskKk(
  question: string,
  topK = 5,
): Promise<AskKkResult> {
  const askEndpoint = getAskEndpoint();
  if (!askEndpoint) {
    return {
      kind: 'unconfigured',
      message:
        'Ask KK is not connected to a live RAG backend yet. Set VITE_ASK_KK_API_URL to your FastAPI service URL to enable it — no simulated answers are generated.',
    };
  }

  const trimmed = question.trim();
  if (trimmed.length < MIN_QUESTION_LENGTH || trimmed.length > MAX_QUESTION_LENGTH) {
    return {
      kind: 'error',
      statusCode: 422,
      message: `Please enter a question between ${MIN_QUESTION_LENGTH} and ${MAX_QUESTION_LENGTH} characters.`,
    };
  }

  const payload: AskKkRequest = {
    question: trimmed,
    top_k: Math.min(10, Math.max(1, Math.round(topK))),
  };

  try {
    const response = await fetch(askEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      return {
        kind: 'error',
        statusCode: response.status,
        message: mapHttpError(response.status),
      };
    }

    const data = (await response.json()) as Partial<AskKkResponse>;
    if (
      typeof data.answer !== 'string' ||
      !Array.isArray(data.sources) ||
      typeof data.grounded !== 'boolean'
    ) {
      return {
        kind: 'error',
        message:
          'Backend response did not match the expected POST /ask contract ({ answer, sources, grounded }).',
      };
    }

    return {
      kind: 'ok',
      message: data.answer,
      sources: data.sources,
      grounded: data.grounded,
    };
  } catch {
    return {
      kind: 'error',
      message:
        'Could not reach the Ask KK API. Verify the backend is running and allows this origin via CORS.',
    };
  }
}
