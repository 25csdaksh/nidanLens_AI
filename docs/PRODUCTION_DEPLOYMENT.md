# Production Deployment Guide

## 1. MongoDB Atlas
1. Create an M0/M10 cluster in MongoDB Atlas.
2. Create a least-privilege database user (`readWrite` on `nidanlens_ai`).
3. Configure Network Access (allow Render outbound IPs or `0.0.0.0/0` with TLS + strong password).
4. Copy the `mongodb+srv://...` connection string to `MONGODB_URI`.

## 2. Private Object Storage (AWS S3 / Cloudflare R2)
1. Create a private bucket (block all public access).
2. Create an IAM/R2 API token with `s3:PutObject`, `s3:GetObject`, `s3:DeleteObject` scoped to that bucket.
3. Set `STORAGE_PROVIDER=s3`, `STORAGE_BUCKET`, `STORAGE_REGION`, `STORAGE_ENDPOINT`, `STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY`.

## 3. Render (Backend & AI Service)
Use `render.yaml` Blueprint or create two Web Services:
- **nidanlens-backend**: Root `backend`, Build `npm ci`, Start `npm start`, Health `/api/v1/health`.
- **nidanlens-ai-service**: Root `ai-service`, Docker runtime (`ai-service/Dockerfile`), Health `/health`.

## 4. Vercel (Frontend)
1. Import `https://github.com/25csdaksh/nidanLens_AI` with Root Directory `frontend`.
2. Set `VITE_API_BASE_URL=https://<your-render-backend>.onrender.com/api/v1`.
3. `frontend/vercel.json` handles SPA routing rewrites.

## 5. Post-Deployment Smoke-Test Checklist
- `GET https://<backend>/api/v1/health` -> `200 OK`
- `GET https://<backend>/api/v1/ready` -> `200 OK` (`database: connected`)
- `GET https://<ai-service>/health` -> `200 OK`
- Register, Login, Upload synthetic PDF, Verify Extraction, Compare Reports, Export Data, Delete Report.
