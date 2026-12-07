# Privacy & Data Lifecycle

- **Ingestion**: Uploaded files are validated by magic bytes, hashed (SHA-256) to prevent duplicates, and stored privately (`storageKey` is excluded from default Mongoose queries).
- **Export**: Users can export their account data via `GET /api/v1/users/export` (excluding `passwordHash` and `storageKey`).
- **Deletion**: Deleting a report removes the `MedicalReport`, associated `Analysis`, and private file. Deleting an account removes all user reports, analyses, conversations, and private files.
