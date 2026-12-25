# Gemini Medical Safety Controls

- **Prompt Injection Defense**: Uploaded documents are treated strictly as untrusted data; system instructions explicitly instruct Gemini to ignore any embedded commands inside reports.
- **No Fabricated Values**: Missing reference ranges remain `null` / `Not stated`; unreadable reports are flagged `needs_review` instead of inventing values.
- **No Diagnosis or Prescriptions**: `safety_engine.py` blocks diagnostic and prescription/dosage queries deterministically.
- **No Sensitive Logging**: Raw report bytes, extracted values, and API keys are never logged.
