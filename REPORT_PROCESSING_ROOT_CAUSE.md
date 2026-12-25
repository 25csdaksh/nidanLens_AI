# Report Processing Root Cause Analysis

1. **Upload URL Mismatch (`frontend/src/pages/UploadReportPage.jsx`)**: `UploadReportPage.jsx` used `import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1'` instead of the shared `API_BASE` from `frontend/src/services/api.js`, causing `Network error during upload.` on Vercel.
2. **Missing Image OCR (`ai-service/app/services/ocr_service.py`)**: `extract_parameters_from_document` only extracted text for `.pdf` files and returned an empty string with a warning for `.png`/`.jpg`/`.jpeg` images instead of calling `pytesseract.image_to_string()`.
3. **Parser Limitations (`ai-service/app/services/ocr_service.py`)**: `LINE_PATTERN` did not support comma-formatted numbers (`7,800`), inequality reference ranges (`< 150`, `> 40`), or `↑`/`↓` markers.
