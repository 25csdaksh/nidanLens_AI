# Security & Privacy Policy

## Core Principles
- **Zero Public Exposure**: Raw medical documents are never served via public URLs.
- **Strict Ownership**: Every report, analysis, and conversation query enforces `userId === req.user.id`.
- **No Sensitive Logging**: Raw medical reports, OCR text, and credentials are never written to application logs.
- **Prompt Injection Defense**: OCR text is parsed into a strict Pydantic schema before any LLM interaction. User chat inputs are sanitized and bounded.
- **Data Deletion**: Users can delete individual reports (removing both DB records and stored files) or their entire account at any time.

## Technical Controls
- Password hashing via `bcryptjs` (cost factor 12).
- JWT stored in `HttpOnly`, `SameSite=Lax` cookies.
- Helmet security headers, strict CORS, and Express rate limiting.
- File upload validation: MIME type allowlist (`application/pdf`, `image/jpeg`, `image/png`), 15MB max size, and path traversal prevention.
