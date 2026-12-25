# Gemini Vision Implementation

- **Model**: `gemini-2.5-flash` (configured via `GEMINI_MODEL`).
- **Multimodal Input**: Sends actual uploaded file bytes (`image/png`, `image/jpeg`, `image/webp`, `application/pdf`) via `inlineData` in `GeminiProvider.extract_medical_report_with_vision`.
- **Numeric Value Parsing**: Parses both JSON numbers and comma-formatted numeric strings (`7,800` -> `7800.0`) via `_to_float`.
- **Original Source Text**: Stored in `sourceText` and displayed under each parameter in `ReportAnalysisPage.jsx`.
