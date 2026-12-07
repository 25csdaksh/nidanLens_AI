# nidanLens_AI

**"Understand Your Reports. See Your Health Clearly."**

nidanLens_AI is an AI-powered medical report intelligence platform designed to help users upload, organize, and understand their laboratory reports through OCR extraction, structured parameter validation, and educational AI explanations.

> **Medical Disclaimer:** nidanLens_AI is strictly an educational and informational tool. It does **not** diagnose diseases, prescribe medication, or replace professional medical consultation.

---

## Architecture Overview

- **Frontend (`frontend/`)**: React 19, Vite, React Router, Vanilla CSS Design System, Recharts, Lucide React.
- **Backend (`backend/`)**: Node.js, Express.js, MongoDB/Mongoose, JWT + HttpOnly Cookie Auth, Helmet, Rate Limiting, Private Storage Abstraction.
- **AI / OCR Service (`ai-service/`)**: Python, FastAPI, Pydantic, OCR Engine abstraction (Tesseract/PaddleOCR/Mock), Gemini API educational explanation service.
- **Documentation (`docs/`)**: Architecture, API Specification, Database Schema, Security & Privacy, Roadmap.

---

## Quick Start

### 1. Environment Setup
Copy `.env.example` to `.env` in root (and/or inside `backend/`, `frontend/`, `ai-service/` as needed).

### 2. Install Dependencies
```bash
npm --prefix frontend install
npm --prefix backend install
pip install -r ai-service/requirements.txt
```

### 3. Run Development Servers
```bash
# Terminal 1: Frontend (http://localhost:5173)
npm run dev:frontend

# Terminal 2: Backend (http://localhost:5000)
npm run dev:backend

# Terminal 3: AI Service (http://localhost:8000)
npm run dev:ai
```

### 4. Run Tests & Builds
```bash
npm run build:frontend
npm run test:frontend
npm run test:backend
npm run test:ai
```
