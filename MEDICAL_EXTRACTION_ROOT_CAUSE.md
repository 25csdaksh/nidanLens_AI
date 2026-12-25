# Medical Extraction Root Cause

1. **Date Misclassification**: `Report Date : 25 Dec 2026` matched `LINE_PATTERN` in `ocr_service.py`, producing `Parameter: 25 Dec, Value: 2026` when falling back to local OCR.
2. **Abbreviated Names with Periods**: `Mean Corpuscular Hemoglobin Conc. (MCHC)` failed `LINE_PATTERN` because `.` was not allowed in parameter names.
3. **Fix**: Added `is_non_clinical_metadata()` filtering in both `ocr_service.py` and `main.py` (Vision + OCR paths), updated `LINE_PATTERN` to allow `.`, and strengthened the Gemini Vision prompt to extract all clinical sections while excluding administrative metadata and dates.
