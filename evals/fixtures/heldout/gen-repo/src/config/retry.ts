// Retry settings for outgoing HTTP calls made by src/http/client.ts.
export const MAX_RETRIES = 4;
export const BASE_BACKOFF_MS = 250;
// Delay before retry n (0-based) is BASE_BACKOFF_MS * 2 ** n.
