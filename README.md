# HireFlow MVP

A local-first recruiting website MVP built with Next.js, TypeScript, Prisma, SQLite, and session-cookie auth.

## Features

- Public job list and job detail pages
- Candidate and employer registration/login
- Employer dashboard for creating, editing, publishing, and closing jobs
- Candidate resume applications with text and file upload
- Employer application inbox with status updates
- Permission checks for employer-only data and protected resume downloads

## Local Setup

1. Install dependencies:

```powershell
corepack pnpm install
```

2. Create the SQLite database and Prisma client:

```powershell
corepack pnpm run db:push
```

3. Seed demo data:

```powershell
corepack pnpm run db:seed
```

4. Start the app:

```powershell
corepack pnpm run dev
```

Open `http://localhost:3000`.

## Demo Accounts

Before running `pnpm run db:seed`, set `HIREFLOW_DEMO_PASSWORD` in your local environment to a password of at least eight characters. The repository does not include or print a default password.

- Employer: `employer@acme.test`
- Employer: `employer@northstar.test`
- Candidate: `candidate@test.com`

## Main Routes

- `/` public jobs
- `/jobs/[id]` job detail and application form
- `/login` login
- `/register/candidate` candidate signup
- `/register/employer` employer signup
- `/my/applications` candidate application history
- `/employer` employer dashboard
- `/employer/jobs` company job management
- `/employer/applications` company application inbox

## API Routes

- `GET /api/health`
- `GET /api/jobs`
- `GET /api/jobs/:id`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/employer/jobs`
- `POST /api/employer/jobs`
- `PATCH /api/employer/jobs/:id`
- `DELETE /api/employer/jobs/:id`
- `POST /api/jobs/:id/applications`
- `GET /api/me/applications`
- `GET /api/employer/applications`
- `PATCH /api/employer/applications/:id`
- `GET /api/resumes/:applicationId`

## Deployment Notes

This MVP stores SQLite data in `prisma/dev.db` and uploaded resumes under `storage/resumes`. Deploy it as a single Node service with persistent disk. Avoid serverless deployment until the database and uploads are moved to managed services such as PostgreSQL and object storage.
