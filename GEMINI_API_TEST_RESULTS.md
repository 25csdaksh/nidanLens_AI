# Gemini API Test Results

- **Live Gemini Vision Test (Synthetic Aarogyam Diagnostics Report)**:
  - **Model**: `gemini-2.5-flash`
  - **Result**: `completed`, **14/14** clinical parameters extracted (`Hemoglobin`, `Total Leukocyte Count`, `Red Blood Cell Count`, `Hematocrit`, `Mean Corpuscular Volume`, `Mean Corpuscular Hemoglobin`, `Mean Corpuscular Hemoglobin Concentration`, `Platelet Count`, `Total Cholesterol`, `Triglycerides`, `HDL`, `LDL`, `VLDL`, `Total Cholesterol / HDL Ratio`), `Triglycerides` (`162 mg/dL`) flagged `high`, and `25 Dec 2026` excluded.
- **Automated CI Suites (Mocked Providers)**:
  - `vite build`, `vitest`, `jest`, `pytest` executed and verified.
