# Beta Launch Checklist

- [x] Frontend production build (`vite build`) passes
- [x] Frontend unit tests (Vitest) pass
- [x] Backend tests (Jest + Supertest) pass
- [x] AI service tests (Pytest) pass
- [x] GitHub Actions CI workflow (`.github/workflows/ci.yml`) configured
- [ ] Vercel project connected (`frontend/`, `VITE_API_BASE_URL` set)
- [ ] Render Backend deployed (`backend/`, `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN`, `AI_SERVICE_URL` set)
- [ ] Render AI Service deployed (`ai-service/Dockerfile`, `AI_PROVIDER=gemini`, `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-2.5-flash` set)
- [ ] S3/R2 private bucket configured (`STORAGE_PROVIDER=s3`) for persistent file storage
