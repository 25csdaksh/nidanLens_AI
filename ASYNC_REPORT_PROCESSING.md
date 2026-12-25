# Asynchronous Report Processing Architecture

1. `POST /api/v1/reports/upload` validates file signature and quota, saves the file privately, creates `MedicalReport` (`processingStatus: 'queued'`), and immediately returns `202 Accepted` with the report ID.
2. `processReportInBackground` updates `processingStatus` to `'processing'`, calls `POST /api/v1/analyze` on `AI_SERVICE_URL`, persists extracted parameters + `Analysis` to MongoDB, and sets `'completed'` or `'needs_review'` (or `'failed'` with a safe error message).
3. `ReportAnalysisPage.jsx` polls `GET /api/v1/reports/:id/status` every 2.5s (up to 40 attempts) and fetches `/analysis` once terminal status is reached.
4. Failed reports preserve the stored file and can be retried via `POST /api/v1/reports/:id/retry` (blocked with `409` if already `queued` or `processing`).
