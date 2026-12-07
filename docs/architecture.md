# nidanLens_AI Architecture

## System Overview
nidanLens_AI follows a three-tier, separately deployable service architecture:

1. **Frontend (React 19 + Vite)**: Deployed on Vercel. Communicates exclusively with the Express REST API over HTTPS.
2. **Backend API (Node.js + Express)**: Deployed on Render (or equivalent). Handles authentication, user management, private file storage, MongoDB persistence, rate limiting, and orchestrates calls to the AI/OCR service.
3. **AI / OCR Service (Python + FastAPI)**: Separately deployable microservice. Performs OCR text extraction, structured parameter parsing, reference range validation, and Gemini-powered educational explanations.
4. **Database (MongoDB Atlas)**: Stores users, medical report metadata, validated parameters, AI explanations, and assistant conversations.
5. **Private Object Storage**: Stores raw uploaded medical documents (PDF, JPG, PNG) with zero public URLs. Local development uses an isolated `./storage/reports` directory excluded from Git.

## Data Flow (Report Upload & Analysis)
1. User uploads a report via the React UI.
2. Backend validates MIME type, file size, and user authentication.
3. Backend stores the file in private storage under a non-guessable storage key.
4. Backend sends the file to the FastAPI AI/OCR service.
5. AI/OCR service extracts text, parses parameters, validates units/ranges, and flags uncertain extractions.
6. AI service generates educational explanations strictly from validated structured data.
7. Backend saves the structured results in MongoDB and returns them to the frontend.
