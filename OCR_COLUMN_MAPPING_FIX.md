# OCR Column Mapping Fix

1. **Root Cause**: `LINE_PATTERN` in `ai-service/app/services/ocr_service.py` previously allowed `name` to start with digits (`[A-Za-z0-9...]`), causing split reference-range lines like `12.0 - 15.5` or `3.8 5.2` to be misparsed as `Parameter: 3.8, Value: 5.2`.
2. **Fixes Implemented**:
   - Updated `LINE_PATTERN` so `name` must start with an alphabetic character (`[A-Za-z]`).
   - Updated `is_non_clinical_metadata()` to reject any candidate with fewer than 2 alphabetic characters.
   - Updated `ReportAnalysisPage.jsx` so users can edit parameter name, value, unit, and reference range before verifying extraction.
