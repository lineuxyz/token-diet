import { MAX_RETRIES, BASE_BACKOFF_MS } from '../config/retry';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function request(url: string, init?: RequestInit): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const res = await fetch(url, init);
      if (res.status < 500) return res;
      lastError = new Error(`HTTP ${res.status}`);
    } catch (err) {
      lastError = err;
    }
    if (attempt < MAX_RETRIES) await sleep(BASE_BACKOFF_MS * 2 ** attempt);
  }
  throw lastError;
}
