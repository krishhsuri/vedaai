# VedaAI – AI Assessment Creator

> Full-stack AI-powered question paper generator for teachers. Built with Next.js, Express, MongoDB, Redis, BullMQ, and Google Gemini.

![VedaAI Banner](./docs/banner.png)

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                  FRONTEND (Next.js 14)               │
│  /assignments   →  List all assignments              │
│  /assignments/create  →  Create form                 │
│  /assignments/[id]    →  AI-generated paper          │
│  State: Zustand | WebSocket: real-time updates       │
└────────────────────┬────────────────────────────────┘
                     │  HTTP + WebSocket
┌────────────────────▼────────────────────────────────┐
│             BACKEND (Express + TypeScript)            │
│  REST API: /api/assignments, /api/jobs               │
│  WebSocket Server (ws) – per-assignment channels     │
└────────┬──────────────┬──────────────┬──────────────┘
         │              │              │
    MongoDB           Redis         BullMQ
  (Mongoose)        (ioredis)     (job queue)
  Assignments       Caching       Generation
  Papers            Job state     jobs
         │                             │
         └─────────── Worker ──────────┘
                   (AI Generation)
                        │
               Google Gemini 1.5 Flash
               (structured JSON output)
```

### Key Design Decisions

- **Structured AI output**: Gemini is called with a strict JSON schema — we never render raw LLM text
- **BullMQ worker**: Jobs process in the background; supports retries (3x exponential backoff)
- **WebSocket channels**: Each assignment has its own subscriber set; clients receive live progress
- **Redis caching**: Assignment list and individual papers cached for 24 hours; invalidated on write
- **No raw HTML print for PDF**: Puppeteer renders a clean HTML template to PDF

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Redis (local or Upstash)
- Google Gemini API key (free at [aistudio.google.com](https://aistudio.google.com/app/apikey))

### Option A: Local Redis (Docker)

```bash
docker run -d -p 6379:6379 redis:alpine
```

### Option B: Upstash (no Docker needed)

Sign up free at [upstash.com](https://upstash.com) → create Redis database → copy the `REDIS_URL`.

---

### 1. Clone & Setup Backend

```bash
cd backend
npm install

# Copy and fill in your values
cp .env.example .env
# Edit .env: set MONGODB_URI, REDIS_URL, GEMINI_API_KEY

npm run dev
# Server: http://localhost:4000
# WebSocket: ws://localhost:4000
```

### 2. Setup Frontend

```bash
cd frontend
npm install

# Already has .env.local with localhost defaults
npm run dev
# App: http://localhost:3000
```

---

## ⚙️ Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `4000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/vedaai` |
| `REDIS_URL` | Redis connection URL | `redis://localhost:6379` |
| `GEMINI_API_KEY` | Google Gemini API key | **Required** |
| `FRONTEND_URL` | Frontend origin for CORS | `http://localhost:3000` |

### Frontend (`frontend/.env.local`)

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | `http://localhost:4000` |
| `NEXT_PUBLIC_WS_URL` | WebSocket URL | `ws://localhost:4000` |

---

## 🔌 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/assignments` | List all assignments |
| `POST` | `/api/assignments` | Create assignment (multipart/form-data) |
| `GET` | `/api/assignments/:id` | Get assignment + generated paper |
| `DELETE` | `/api/assignments/:id` | Delete assignment |
| `POST` | `/api/assignments/:id/regenerate` | Re-queue AI generation |
| `GET` | `/api/assignments/:id/pdf` | Download PDF |
| `GET` | `/api/jobs/:jobId/status` | Poll job status |
| `GET` | `/health` | Health check |

### WebSocket Events (server → client)

| Event | Payload | Description |
|-------|---------|-------------|
| `subscribed` | `{ assignmentId }` | Subscription confirmed |
| `job:processing` | `{ assignmentId, message, progress }` | Worker started |
| `job:progress` | `{ assignmentId, message, progress }` | Progress update |
| `job:complete` | `{ assignmentId, message, progress: 100 }` | Paper ready |
| `job:error` | `{ assignmentId, message }` | Generation failed |

**Client subscribes** by sending: `{ "type": "subscribe", "assignmentId": "<id>" }`

---

## 📁 Project Structure

```
VedaAI/
├── backend/
│   └── src/
│       ├── index.ts              # Express + WS server entry
│       ├── lib/
│       │   ├── mongodb.ts        # Mongoose connection
│       │   ├── redis.ts          # ioredis client
│       │   └── websocket.ts      # WS server + broadcast
│       ├── models/
│       │   ├── Assignment.ts     # Assignment schema
│       │   └── GeneratedPaper.ts # Generated paper schema
│       ├── queues/
│       │   └── generationQueue.ts # BullMQ queue definition
│       ├── routes/
│       │   ├── assignments.ts    # CRUD + regenerate
│       │   ├── jobs.ts           # Job status
│       │   └── pdf.ts            # Puppeteer PDF export
│       ├── services/
│       │   ├── aiService.ts      # Gemini prompt + parse
│       │   └── cacheService.ts   # Redis get/set helpers
│       └── workers/
│           └── generationWorker.ts # BullMQ worker
│
└── frontend/
    └── src/
        ├── app/
        │   ├── assignments/
        │   │   ├── page.tsx        # List page
        │   │   ├── create/page.tsx # Create form
        │   │   └── [id]/page.tsx   # Output page
        │   ├── layout.tsx
        │   └── globals.css
        ├── components/
        │   ├── layout/             # Sidebar, Topbar
        │   ├── assignments/        # Cards, form, file upload
        │   └── output/             # Paper, sections, badges
        ├── hooks/
        │   └── useWebSocket.ts     # WS hook with auto-reconnect
        ├── lib/api.ts              # Fetch wrapper
        ├── store/
        │   └── assignmentStore.ts  # Zustand global store
        └── types/index.ts          # Shared TypeScript types
```

---

## 🧪 Testing the Flow

1. Open `http://localhost:3000`
2. Click **"Create Your First Assignment"**
3. Fill in: Title, Subject, Class (e.g. "Quiz on Electricity", "Physics", "8th")
4. Add/configure question types and marks
5. Click **"Generate Paper"**
6. Watch real-time progress bar via WebSocket
7. View the structured question paper
8. Download as PDF or click **Regenerate**

---

## 🚢 Deployment & Direct Hosting

To deploy the full-stack app directly to production, follow these standard steps to host both frontend and backend for free:

### 1. Backend Deployment (Render)

We have included a `render.yaml` Blueprint file at the root. Render will read this and set up the service automatically:

1. Push the code to your GitHub Repository.
2. Sign in to [Render](https://render.com).
3. Go to **Blueprints** → Click **New Blueprint Instance**.
4. Connect your GitHub repository.
5. Render will automatically detect the backend service configuration from `render.yaml`.
6. Fill in the required environment variables:
   - `MONGODB_URI`: Your MongoDB Atlas connection string (or use our file-based fallback database automatically if left blank).
   - `GEMINI_API_KEY`: Your Gemini API key.
   - `FRONTEND_URL`: The URL of your Vercel frontend (you can update this after deploying the frontend).
7. Click **Deploy**. Copy the generated backend URL (e.g., `https://vedaai-backend.onrender.com`).

---

### 2. Frontend Deployment (Vercel)

Next.js monorepos deploy seamlessly on Vercel:

1. Sign in to [Vercel](https://vercel.com).
2. Click **Add New** → **Project** → Select your GitHub repository.
3. In the project setup:
   - **Framework Preset**: Next.js
   - **Root Directory**: Click Edit and select `frontend`.
4. Expand **Environment Variables** and add:
   - `NEXT_PUBLIC_API_URL`: Your Render backend URL (e.g. `https://vedaai-backend.onrender.com`).
   - `NEXT_PUBLIC_WS_URL`: Your Render WebSocket URL (replace `https://` with `wss://`, e.g. `wss://vedaai-backend.onrender.com`).
5. Click **Deploy**. Copy your production frontend URL (e.g. `https://vedaai-frontend.vercel.app`) and add it as the `FRONTEND_URL` in the Render environment variables.

---

## 🔑 Getting a Gemini API Key

1. Go to [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
2. Sign in with Google
3. Click **"Create API Key"**
4. Copy and paste into `backend/.env` as `GEMINI_API_KEY`

Free tier: 60 requests/minute, 1500 requests/day — more than enough for development and demos.

---

## ✨ Features

- ✅ Pixel-perfect Figma implementation (all 4 screens)
- ✅ Multi-section question papers (Section A, B, C...)
- ✅ Difficulty tagging (Easy / Moderate / Hard) with color badges
- ✅ Complete answer key generated alongside questions
- ✅ Real-time generation progress via WebSocket
- ✅ PDF download (Puppeteer — clean formatting, not raw HTML print)
- ✅ Regenerate button
- ✅ Form validation (no empty/negative values)
- ✅ Redis caching with cache invalidation
- ✅ BullMQ background jobs with 3x retry
- ✅ File upload support
- ✅ Mobile responsive layout
