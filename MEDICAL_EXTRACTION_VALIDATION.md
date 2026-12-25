# Medical Extraction Validation

- **Pydantic Validation**: `VisionExtractionResult` and `VisionParameterItem` validate all extracted fields before persistence.
- **Metadata Rejection**: `is_non_clinical_metadata()` filters out dates (`25 Dec 2026`), patient names, IDs, and administrative text.
- **Safety Boundaries**: Missing reference ranges remain `null` / `Not stated`; unreadable reports are flagged `needs_review`.
