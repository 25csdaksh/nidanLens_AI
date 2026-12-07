# API Specification (v1)

Base URL: `/api/v1`

## Authentication
- `POST /auth/register` — Register a new user account.
- `POST /auth/login` — Authenticate and receive JWT (HttpOnly cookie + token).
- `POST /auth/logout` — Clear authentication cookie.
- `GET /auth/me` — Get current authenticated user profile.

## Medical Reports
- `POST /reports/upload` — Upload a PDF/JPG/PNG medical report (multipart/form-data).
- `GET /reports` — List all reports belonging to the authenticated user.
- `GET /reports/:id` — Get a specific report's metadata and extracted parameters.
- `DELETE /reports/:id` — Permanently delete a report and its stored file.
- `GET /reports/:id/analysis` — Get structured analysis and educational explanations.
- `POST /reports/:id/verify-extraction` — Submit user verification/corrections for extracted parameters.

## History & Trends
- `GET /history` — Get historical report summaries.
- `GET /history/:parameter` — Get longitudinal trend data for a specific parameter.

## AI Assistant
- `POST /assistant/chat` — Ask educational questions about a specific report or general lab terminology.

## User Profile & Privacy
- `GET /users/profile` — Fetch user profile and preferences.
- `PATCH /users/profile` — Update user profile or preferences.
- `DELETE /users/account` — Permanently delete user account and all associated medical data.
