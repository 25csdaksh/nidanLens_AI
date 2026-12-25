# Gemini Setup Guide

Set these environment variables in `ai-service` (Render `nidanlens-ai-service` or local `.env`):
- `AI_PROVIDER=gemini`
- `GEMINI_API_KEY=<your-gemini-api-key>`
- `GEMINI_MODEL=gemini-2.5-flash`
- `GEMINI_REQUEST_TIMEOUT_SECONDS=45`
- `GEMINI_MAX_RETRIES=2`

Set on `backend` (`nidanlens-backend`):
- `AI_SERVICE_URL=https://nidanlens-ai-service.onrender.com`
- `AI_SERVICE_TIMEOUT_MS=90000`
