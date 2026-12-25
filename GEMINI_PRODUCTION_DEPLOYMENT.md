# Gemini Production Deployment

- **AI Service (Render Docker)**: `ai-service/Dockerfile` runs Uvicorn with `pypdf`, `Pillow`, and `tesseract-ocr` + `poppler-utils` fallback.
- **Backend (Render Node)**: Calls `AI_SERVICE_URL` with 90s timeout to accommodate free-tier cold starts.
- **Frontend (Vercel)**: Polls `GET /api/v1/reports/:id/status` and provides `Retry Analysis` (`POST /api/v1/reports/:id/retry`) on failed reports.
