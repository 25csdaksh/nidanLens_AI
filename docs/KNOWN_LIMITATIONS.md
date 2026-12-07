# Known Limitations

1. **Ephemeral Local Storage**: Render's local filesystem is ephemeral; `STORAGE_PROVIDER=s3` with AWS S3 or Cloudflare R2 is required for persistent production file storage.
2. **Scanned PDF OCR**: Requires `tesseract-ocr` and `poppler-utils` (included in `ai-service/Dockerfile`).
3. **Medical Disclaimer**: nidanLens_AI is an educational tool only and does not diagnose diseases, prescribe medication, or replace professional medical consultation.
4. **Regulatory Compliance**: No HIPAA/GDPR/clinical certification is claimed without a formal compliance audit.
