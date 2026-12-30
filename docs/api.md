# CareerTrack REST API Reference

Base URL: `/api`

All responses follow a consistent envelope:

```json
{
  "success": true,
  "message": "Human-readable status message",
  "data": { },
  "meta": { }
}
```

## Health

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API health status and UTC timestamp |

## Authentication (`/api/auth`)

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public (rate-limited) | Create account, set HttpOnly JWT cookie |
| `POST` | `/api/auth/login` | Public (rate-limited) | Authenticate user, set HttpOnly JWT cookie |
| `POST` | `/api/auth/logout` | Public | Clear authentication cookie |
| `GET` | `/api/auth/me` | Required | Fetch authenticated user profile |
| `PATCH` | `/api/auth/profile` | Required | Update `name`, `targetRole`, `location`, `bio` |
| `PATCH` | `/api/auth/password` | Required | Verify current password and update to new password |

## Applications (`/api/applications`)

All routes require a valid JWT cookie or `Authorization: Bearer <token>` header.

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/applications` | List user applications with `search`, `status`, `employmentType`, `sortBy`, `sortOrder`, `page`, `limit` |
| `POST` | `/api/applications` | Create a new application scoped to current user |
| `GET` | `/api/applications/:id` | Retrieve single owned application |
| `PATCH` | `/api/applications/:id` | Update whitelisted fields of an owned application |
| `PATCH` | `/api/applications/:id/status` | Update status of an owned application |
| `DELETE` | `/api/applications/:id` | Delete an owned application |
| `GET` | `/api/applications/stats/dashboard` | Compute summary KPIs, status distribution, recent applications, and upcoming/overdue follow-ups |
| `GET` | `/api/applications/stats/schedule` | Retrieve upcoming interviews, past interviews, overdue follow-ups, and upcoming follow-ups |
