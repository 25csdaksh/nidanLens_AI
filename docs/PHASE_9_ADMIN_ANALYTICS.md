# Phase 9 — Admin Console & Analytics

## Roles & Access Control
- `User.role`: `'user'` (default) or `'admin'`.
- `User.isActive`: `true` (default) or `false`. Disabled users are rejected by `requireAuth`.
- All `/api/v1/admin/*` endpoints are protected by `requireAuth` + `requireAdmin` (returns `403` for non-admin users).
- Administrators cannot disable their own account or the last active administrator.

## Admin Bootstrap Procedure
No public admin-registration endpoint exists. To promote an existing user to `admin`, update their document directly in MongoDB Atlas or `mongosh`:
```js
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
```

## Privacy & Audit Logging
- Admin user lists return only `name`, `email`, `role`, `isActive`, `createdAt` (no medical reports, extracted values, or chat contents).
- `AuditLog` records `actorId`, `action`, `targetId`, `requestId`, and `createdAt`.
