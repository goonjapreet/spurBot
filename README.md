# Spur Support Chat (Full Stack)

AI customer-support chat built with:

- **Backend:** Node.js + TypeScript (Express), SQLite persistence, optional Redis cache, OpenAI LLM proxy
- **Frontend:** React + Vite (TypeScript)
- **Tooling:** npm workspaces (`backend`, `frontend`)

## Prerequisites

- Node.js 20+
- OpenAI API key (or swap `OPENAI_MODEL`/provider as needed)
- Optional: Redis (set `REDIS_URL`) if you want cached responses

## Setup

```bash
npm install

# configure env files (never commit the real .env files)
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Fill in `backend/.env` with at least:

```
OPENAI_API_KEY=sk-your-openai-key
PORT=4000
OPENAI_MODEL=gpt-4o-mini
SQLITE_PATH=./data/chat.db   # default already
REDIS_URL=redis://localhost:6379  # optional
```

The backend automatically creates the SQLite database file (and parent folder) on first run.

## Running locally

Start both apps together:

```bash
npm run dev
```

- Backend: http://localhost:4000
- Frontend: http://localhost:5173 (proxying `/chat` & `/api` to the backend)

Individual targets:

```bash
npm run dev:backend
npm run dev:frontend
```

## Production-style build

```bash
npm run build
# then
npm --workspace backend run start
npm --workspace frontend run preview
```

The frontend build can also be served by any static host (output in `frontend/dist`). Point it at your deployed backend via `VITE_API_BASE`.

## API overview

| Endpoint | Description |
| --- | --- |
| `GET /api/health` | Returns model info + OpenAI/Redis readiness |
| `GET /chat` | Lists recent conversations (id, timestamps, last snippet) |
| `GET /chat/:sessionId` | Returns `{ sessionId, messages[] }` for the given conversation |
| `POST /chat/message` | Accepts `{ message: string, sessionId?: string }` and responds with `{ sessionId, reply }` |

Conversations + messages are stored in SQLite tables (`backend/data/chat.db`). Redis, when configured, caches recent LLM replies per conversation turn.

## Workspace layout

```
.
├── backend/         # Express API + SQLite + Redis cache helper
│   ├── src/
│   └── data/
└── frontend/        # React (Vite) SPA
    └── src/
```

Happy hacking! Reach out via `npm run dev` and test the full support workflow.
