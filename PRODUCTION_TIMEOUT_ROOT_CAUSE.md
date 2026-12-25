# Production Timeout Root Cause Analysis

1. **Gemini 2.5 Flash Thinking Mode Latency**: `gemini-2.5-flash` enables thinking tokens by default, adding ~10–15s of overhead across the Vision Extraction + Batch Explanation calls (~16.77s warm).
2. **Render Free-Tier Cold Start + Timeout Mismatch**: When `nidanlens-ai-service` wakes from sleep (30–50s) and runs Vision + Explanations (~17s), total elapsed time exceeded the earlier 30s/60s `AI_SERVICE_TIMEOUT_MS` budget.
3. **Fixes Implemented**:
   - Set `thinkingConfig: { thinkingBudget: 0 }` for `gemini-2.5*` in `ai-service/app/services/gemini_provider.py` (cutting single-call latency to ~2.4s).
   - Increased default `AI_SERVICE_TIMEOUT_MS` to `120000` (120s) in `backend/src/config/env.js`.
   - Added privacy-safe structured timing logs (`requestId`, `aiDurationMs`, `totalDurationMs`) in `backend/src/controllers/reportController.js`.
