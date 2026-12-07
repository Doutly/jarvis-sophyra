# JARVIS — Sophyra AI Co-Founder (Starter)

An independent starter application for Sophyra's internal AI co-founder. It does **not** connect to the existing Sophyra production app.

## Architecture
- `frontend/`: React + Vite command-center UI
- `backend/`: Node.js + Express API
- PostgreSQL: isolated JARVIS database on host port `5433`
- OpenAI Responses API: server-side only; API key never goes to the browser

## Requirements
- Node.js 20+
- npm
- Docker Desktop / Docker Engine with Compose
- An OpenAI API key for live AI responses

## 1. Configure environment

Copy `backend/.env.example` to `backend/.env` and set `OPENAI_API_KEY`.
You may also change `OPENAI_MODEL` to a model enabled for your API project.

Do not commit `.env` files or paste API keys into chat.

## 2. Start PostgreSQL

From the project root:

```bash
docker compose up -d postgres
```

PostgreSQL is exposed on `localhost:5433`, not the default 5432, to reduce conflicts with other local projects.

## 3. Start backend

```bash
cd backend
npm install
npm run db:init
npm run dev
```

Backend: http://localhost:4000
Health check: http://localhost:4000/api/health

The initial database schema is created by `npm run db:init`.

## 4. Start frontend

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## Current capabilities
- JARVIS chat using the OpenAI Responses API
- Department/agent directory
- Dashboard summary and recommendation list
- Create recommendation drafts
- Approval queue data model and endpoints
- PostgreSQL persistence for conversations, messages, recommendations and approvals
- Demo mode when `OPENAI_API_KEY` is not configured

## Important safety boundaries
This starter has no AWS, SSH, GitHub, email, payment, deployment, or production-system execution tools.
Approval endpoints only update approval state; they do not execute external actions.
Do not add production credentials until authentication, authorization, audit review and environment isolation are implemented.

## Next development milestones
1. Add founder authentication and role-based access.
2. Add company profile, goals, KPI and document ingestion.
3. Add specialist agent orchestration and tool registry.
4. Add approval-bound action execution with idempotency and audit trails.
5. Add integrations one at a time, initially read-only.
6. Add proactive scheduled reports.
7. Add voice and production deployment.

## API overview
- `GET /api/health`
- `GET /api/dashboard`
- `GET /api/agents`
- `POST /api/chat`
- `GET /api/recommendations`
- `POST /api/recommendations`
- `GET /api/approvals`
- `POST /api/approvals/:id/approve`
- `POST /api/approvals/:id/reject`

This is a development scaffold, not a production-ready company operating system.
