# VedaAI — AI-Powered Assessment Generator

> Helping teachers reclaim their time. VedaAI generates structured, curriculum-aligned question papers in seconds using Google Gemini — complete with an answer key, difficulty tagging, and PDF export.

---

## The Problem

Creating a quality question paper takes a teacher anywhere from 1–3 hours. They need to balance difficulty, cover the syllabus, write clear questions, and prepare a separate answer key. This is repetitive, manual work — and it happens every single week.

VedaAI eliminates that. A teacher fills out a short form, clicks **Generate**, and gets a complete, print-ready paper with an answer key in under a minute.

---

## What It Does

- **AI-Generated Papers** — Powered by Gemini 1.5 Flash with a strict JSON schema. The output is never raw LLM text — it's always a typed, validated data structure.
- **Multi-Section Papers** — Section A (MCQs), Section B (Short Answer), Section C (Long Answer), fully configurable.
- **Difficulty Tagging** — Every question is tagged Easy / Moderate / Hard, distributed at a ~30/50/20 ratio.
- **Complete Answer Key** — Generated alongside the paper, not as an afterthought.
- **Real-Time Progress** — WebSocket channels push live status updates (0% → 100%) to the UI as the job runs in the background.
- **PDF Export** — Puppeteer renders a clean, formatted PDF — not a browser print hack.
- **File Upload** — Teachers can attach syllabus PDFs or notes to influence the generation.
- **Regenerate** — One click to get a fresh paper on the same topic.

---

## Technical Architecture

```
┌─────────────────────────────────────────────────┐
│              FRONTEND  (Next.js 14)              │
│  /assignments        → Assignment list           │
│  /assignments/create → Create & configure        │
│  /assignments/[id]   → Live progress + output   │
│                                                  │
│  State: Zustand  |  Realtime: WebSocket hook     │
└────────────────────┬────────────────────────────┘
                     │  HTTP + WebSocket
┌────────────────────▼────────────────────────────┐
│           BACKEND  (Express + TypeScript)        │
│  REST API   — /api/assignments, /api/jobs        │
│  WebSocket  — per-assignment subscriber rooms    │
└──────────┬──────────────┬──────────┬────────────┘
           │              │          │
        MongoDB         Redis      BullMQ
       (Mongoose)     (ioredis)  (job queue)
      Assignments      Caching    Generation
        Papers        Job state     jobs
           │                         │
           └────────── Worker ────────┘
                    (background)
                         │
              Google Gemini 1.5 Flash
              (structured JSON output
               with schema enforcement)
```

### Key Engineering Decisions

| Decision | Rationale |
|---|---|
| **Structured AI output with a response schema** | Gemini is called with a strict `responseSchema`. We parse typed objects, never raw text — making the output predictable and safe to render. |
| **BullMQ background jobs** | AI generation can take 5–15 seconds. Offloading to a queue with 3x exponential backoff means the API stays responsive and failures are handled gracefully. |
| **WebSocket rooms per assignment** | Each assignment gets its own subscriber set. Progress events are broadcast only to clients watching that specific paper — no polling, no wasted bandwidth. |
| **Redis caching** | Assignment lists and generated papers are cached for 24 hours with explicit cache invalidation on writes, keeping database reads near-zero for repeat views. |
| **Puppeteer PDF** | Browser `window.print()` produces inconsistent results across devices. Puppeteer renders a controlled HTML template server-side, guaranteeing consistent PDF output every time. |
| **Graceful degradation** | If Redis is offline, jobs execute directly (no queue). If the Gemini API key is missing, a high-quality mock generator kicks in. The app never hard-crashes. |

---

## Project Structure

```
VedaAI/
├── backend/
│   └── src/
│       ├── index.ts                  # Express + WebSocket server entry
│       ├── lib/
│       │   ├── mongodb.ts            # Mongoose connection + retry
│       │   ├── redis.ts              # ioredis client
│       │   └── websocket.ts          # WS server + broadcast helpers
│       ├── models/
│       │   ├── Assignment.ts         # Assignment schema + types
│       │   └── GeneratedPaper.ts     # Generated paper schema + types
│       ├── queues/
│       │   └── generationQueue.ts    # BullMQ queue definition
│       ├── routes/
│       │   ├── assignments.ts        # CRUD + regenerate endpoints
│       │   ├── jobs.ts               # Job status polling
│       │   └── pdf.ts                # Puppeteer PDF export
│       ├── services/
│       │   ├── aiService.ts          # Gemini prompt engineering + schema parsing
│       │   └── cacheService.ts       # Redis get/set/invalidate helpers
│       └── workers/
│           └── generationWorker.ts   # BullMQ worker (concurrency: 3)
│
└── frontend/
    └── src/
        ├── app/
        │   ├── assignments/page.tsx        # Assignment list
        │   ├── assignments/create/page.tsx # Create form
        │   └── assignments/[id]/page.tsx   # Paper output + live progress
        ├── components/
        │   ├── layout/                     # Sidebar, Topbar, MobileNav
        │   ├── assignments/                # Cards, form, file upload, question config
        │   └── output/                     # Paper renderer, sections, difficulty badges
        ├── hooks/
        │   └── useWebSocket.ts             # WS hook with auto-reconnect + exponential backoff
        ├── lib/api.ts                      # Typed fetch wrapper
        ├── store/assignmentStore.ts        # Zustand global store
        └── types/index.ts                  # Shared TypeScript types
```

---

## Running Locally

### Prerequisites

- Node.js 18+
- MongoDB (local or [MongoDB Atlas](https://cloud.mongodb.com) — free tier)
- Redis (Docker or [Upstash](https://upstash.com) — free tier)
- Google Gemini API key (free at [aistudio.google.com](https://aistudio.google.com/app/apikey))

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# Fill in MONGODB_URI, REDIS_URL, GEMINI_API_KEY in .env
npm run dev
# API server: http://localhost:4000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
# App: http://localhost:3000
```

---

## Environment Variables

### `backend/.env`

| Variable | Description | Required |
|---|---|---|
| `PORT` | Server port (default `4000`) | No |
| `MONGODB_URI` | MongoDB connection string | **Yes** |
| `REDIS_URL` | Redis connection URL | **Yes** |
| `GEMINI_API_KEY` | Google Gemini API key | **Yes** |
| `FRONTEND_URL` | Frontend origin for CORS | No (defaults to `localhost:3000`) |

### `frontend/.env.local`

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API URL |
| `NEXT_PUBLIC_WS_URL` | WebSocket URL (`ws://` or `wss://`) |

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/assignments` | List all assignments |
| `POST` | `/api/assignments` | Create assignment (multipart/form-data) |
| `GET` | `/api/assignments/:id` | Get assignment + generated paper |
| `DELETE` | `/api/assignments/:id` | Delete assignment |
| `POST` | `/api/assignments/:id/regenerate` | Re-queue AI generation |
| `GET` | `/api/assignments/:id/pdf` | Download PDF |
| `GET` | `/api/jobs/:jobId/status` | Poll job status |
| `GET` | `/health` | Health check |

### WebSocket Events (server → client)

Clients subscribe by sending `{ "type": "subscribe", "assignmentId": "<id>" }` after connecting.

| Event | Payload | Description |
|---|---|---|
| `subscribed` | `{ assignmentId }` | Subscription confirmed |
| `job:processing` | `{ assignmentId, message, progress: 10 }` | Worker picked up the job |
| `job:progress` | `{ assignmentId, message, progress }` | Incremental progress update |
| `job:complete` | `{ assignmentId, message, progress: 100 }` | Paper is ready |
| `job:error` | `{ assignmentId, message }` | Generation failed |

---

## Deployment

The project is designed to deploy for free on **Render** (backend) and **Vercel** (frontend).

### Backend → Render

A `render.yaml` Blueprint is included at the root. Render will auto-detect it.

1. Push code to GitHub.
2. Go to [Render](https://render.com) → **Blueprints** → **New Blueprint Instance**.
3. Connect your repository.
4. Set the required environment variables (`MONGODB_URI`, `GEMINI_API_KEY`, `FRONTEND_URL`).
5. Deploy. Copy the generated URL (e.g. `https://vedaai-backend.onrender.com`).

### Frontend → Vercel

1. Go to [Vercel](https://vercel.com) → **Add New Project** → Select your repository.
2. Set **Root Directory** to `frontend`.
3. Add environment variables:
   - `NEXT_PUBLIC_API_URL` → your Render backend URL
   - `NEXT_PUBLIC_WS_URL` → same URL with `https://` replaced by `wss://`
4. Deploy. Copy your Vercel URL and add it as `FRONTEND_URL` in your Render environment variables.

---

## Feature Checklist

- [x] AI-generated question papers (Gemini 1.5 Flash, structured JSON output)
- [x] Multi-section paper configuration (question type, count, marks per question)
- [x] Difficulty tagging per question (Easy / Moderate / Hard)
- [x] Complete answer key generated alongside questions
- [x] Real-time progress bar via WebSocket (no polling)
- [x] PDF download via Puppeteer
- [x] Regenerate button
- [x] File upload (attach reference material)
- [x] Background job processing with BullMQ + 3x retry
- [x] Redis caching with cache invalidation on writes
- [x] Full form validation (no empty or negative values)
- [x] Mobile-responsive layout
- [x] Graceful degradation (works without Redis or Gemini key)

---

## Getting a Gemini API Key

1. Go to [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
2. Sign in with Google
3. Click **"Create API Key"**
4. Paste it into `backend/.env` as `GEMINI_API_KEY`

Free tier: 60 requests/minute · 1,500 requests/day — more than enough for development and demos.
