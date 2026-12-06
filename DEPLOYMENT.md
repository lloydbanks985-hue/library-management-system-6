# Deployment

## Overview
| Part | Host | URL |
|---|---|---|
| Database | <provider> | (private) |
| api/ | <provider> | https://<api-url> |
| client/ | <provider> | https://<client-url> |

## Backend (api/)
1. Provision PostgreSQL; copy the connection string.
2. Create the web service from the GitHub repo, root directory `api/`.
3. Build command: `npm ci && npx prisma generate && npm run build`
4. Start command: `npx prisma migrate deploy && node dist/main`
5. Environment variables: `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`, `PORT`.
6. Verify: `GET https://<api-url>/<health-route>` returns 200.

## Frontend (client/)
1. Create the project from the repo, root directory `client/`.
2. Build command: `npm run build`; output directory: `dist`.
3. Environment variable: `VITE_API_URL=https://<api-url>`.
4. Add an SPA rewrite so all routes serve `index.html`.

## Issues Encountered & Resolutions
| Issue | Cause | Fix |
|---|---|---|
| CORS errors in production | `CORS_ORIGIN` not set to client URL | Set env var and redeploy |
| Prisma client missing at build | `prisma generate` not run | Added to build command |
| <add yours> | | |

## Production Regression Checklist
- [ ] Register / login
- [ ] Add to reading list
- [ ] Create borrow request
- [ ] Librarian approves and marks returned (late fine correct)
- [ ] Booking succeeds; overlapping booking returns 409
- [ ] Advanced feature works end to end
- [ ] Mobile layout checked
