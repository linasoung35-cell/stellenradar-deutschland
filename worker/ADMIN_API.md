# StellenRadar admin API

The Worker exposes authenticated admin routes:

- `GET /api/admin/submissions` lists pending submissions.
- `GET /api/admin/jobs` lists approved listings.
- `PATCH /api/admin/jobs/:id` approves or rejects a listing with `{ "status": "approved" }` or `{ "status": "rejected" }`.
- `PATCH /api/admin/jobs/:id` updates listing fields (`title`, `company`, `location`, `work_type`, `email`, `description`).

All routes require an unexpired bearer token issued by `POST /api/admin/login`.
