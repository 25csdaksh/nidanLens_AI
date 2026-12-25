# Gemini Fallback Root Cause Analysis

1. **Transient HTTP 503 Bursts**: Gemini returned `HTTP 503` during peak load, and `GeminiProvider._call_gemini_rest` only retried 2 times with short 0.5s/1.0s backoff and no jitter or `Retry-After` header support.
2. **Fix**: Increased `GEMINI_MAX_RETRIES` default to `3` with exponential backoff (`1s, 2s, 4s`) + random jitter and `Retry-After` header respect for `429`/`503`, while preserving exact HTTP status codes (`HTTP 429`, `HTTP 503`, `HTTP 401`, `HTTP 502`, `HTTP 504`) in error messages.
