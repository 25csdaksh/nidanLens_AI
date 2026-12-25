# Analysis Endpoint 404 Root Cause

- **Requested Endpoint**: `GET /api/v1/reports/:id/analysis`
- **Actual Registered Route**: `GET /api/v1/reports/:id/analysis` in `backend/src/routes/reportRoutes.js`
- **Root Cause**:
  1. `ReportAnalysisPage.jsx` unconditionally requested `GET /reports/:id/analysis` in `Promise.all` on mount and after polling—even when `processingStatus` was `queued`, `processing`, or `failed` (before an `Analysis` document existed).
  2. `getReportAnalysis` in `backend/src/controllers/reportController.js` returned `404 Analysis not found` whenever no `Analysis` document existed yet, even when the parent `MedicalReport` existed in `queued`/`processing`/`failed` state.
  3. Default `AI_SERVICE_TIMEOUT_MS` (30s) could time out on Render cold starts + OCR + Gemini calls, leaving reports in `failed` state with no `Analysis` document.
