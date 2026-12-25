# Medical Extraction Regression Tests

- `ai-service/tests/test_ocr_parser.py::test_rejects_dates_and_extracts_14_synthetic_parameters`: Verifies `25 Dec 2026` and `Patient Name` are excluded while all 14 synthetic CBC + Lipid Profile parameters are extracted and `Triglycerides` (162 mg/dL vs `< 150`) is flagged `Above stated range`.
- `ai-service/tests/test_gemini_vision.py`: Verifies mocked Gemini Vision structured extraction and malformed JSON rejection.
- **Suite Results**: `vite build` passed; `vitest` 1/1 passed; `jest` 17/17 passed (7 suites); `pytest` 14 passed, 1 skipped (`RUN_LIVE_GEMINI_TESTS=1` gated).
