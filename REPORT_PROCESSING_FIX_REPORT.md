# Report Processing Fix Report

## Fixes Implemented
- **Frontend**: Exported `API_BASE` from `frontend/src/services/api.js` and used it in `frontend/src/pages/UploadReportPage.jsx`.
- **AI/OCR Service**: Added `PIL.ImageOps` grayscale + autocontrast preprocessing and `pytesseract.image_to_string()` for `.png`, `.jpg`, `.jpeg` in `ai-service/app/services/ocr_service.py`.
- **Parameter Parser**: Updated `LINE_PATTERN` and `_classify_status` to handle comma-formatted values and `<`/`>` reference ranges.

## Verification Results
- `vite build`: Passed
- `vitest run`: 1/1 passed
- `jest`: 15/15 passed (6 suites)
- `pytest -v`: 11 passed, 1 skipped (`RUN_LIVE_GEMINI_TESTS=1` gated)
