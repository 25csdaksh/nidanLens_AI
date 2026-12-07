# Production Runbook

## Health & Readiness Checks
- **Backend Health**: `GET /api/v1/health` -> `200 OK`
- **Backend Readiness**: `GET /api/v1/ready` -> `200 OK` (`database: connected`)
- **AI Service Health**: `GET /health` -> `200 OK`

## Rollback Procedure
1. **Vercel**: Promote the previous stable deployment in Vercel Dashboard → Deployments.
2. **Render**: Trigger **Manual Deploy → Previous Commit** on `nidanlens-backend` and `nidanlens-ai-service`.
3. **Database**: Restore from MongoDB Atlas automated snapshot if schema/data rollback is required.
