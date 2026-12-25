# Gemini Medical Analysis Architecture

1. **Upload & Quota**: Express validates file magic bytes (`PDF`, `PNG`, `JPEG`), checks SHA-256 duplicate hash, enforces monthly subscription quota (`checkAndIncrementUsage`), stores the file privately, and queues background processing.
2. **Gemini Vision Extraction (`ai-service/app/services/gemini_provider.py`)**: Sends the image or PDF bytes via `inlineData` to `GEMINI_MODEL` (`gemini-2.5-flash`) with strict JSON schema validation (`VisionExtractionResult`). Falls back to `pypdf`/`pytesseract` if Gemini Vision is unavailable.
3. **Batched Educational Explanations**: All extracted parameters are explained in a single batched Gemini call (`explain_parameters_batch`) to prevent per-parameter request timeouts.
4. **Retry Safety**: Failed reports preserve their private file and can be retried via `POST /api/v1/reports/:id/retry` without creating duplicate records.
