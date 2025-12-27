# Spur Support Chat (Full Stack)

Full-stack AI support chat built with a TypeScript/Express backend, SQLite persistence, optional Redis caching, and a React + Vite frontend.

## Prerequisites

- Node.js 20+
- npm 10+
- OpenAI API key (or another compatible provider + model)
- Optional: Redis server if you want cached responses (`REDIS_URL`)

## Environment configuration

The repo uses npm workspaces, so environment files live under each package.

1. Copy the example env files (never commit the real ones):

   ```bash
   npm install
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```

2. Fill in the backend env (minimum values shown):

   ```
   OPENAI_API_KEY=sk-your-openai-key            # required unless you swap to another provider
   PORT=4000                                    # Express listen port
   OPENAI_MODEL=gpt-4o-mini                     # model name passed to OpenAI
   SQLITE_PATH=./data/chat.db                   # relative to backend/
   REDIS_URL=redis://localhost:6379             # optional cache; leave blank to disable
   CORS_ORIGINS=http://localhost:5173           # comma-separated list; include your deployed frontend origin
   MAX_MESSAGE_LENGTH=1200                      # optional override for request validation limit
   ```

3. Update the frontend env so the browser points at your API (defaults are fine for local dev):

   ```
   VITE_API_BASE=http://localhost:4000
   ```

### Render deployment quick-start

- **Backend web service:** point Render at `backend/`, set the build command to `npm install && npm run build`, and start command to `npm --workspace backend run start`. Add env vars `OPENAI_API_KEY`, `OPENAI_MODEL`, `SQLITE_PATH`, `REDIS_URL` (optional), `CORS_ORIGINS` (include your static site URL), and `MAX_MESSAGE_LENGTH` if you need a non-default limit. Leave `PORT` unset so Render injects it automatically.
- **Frontend static site:** deploy `frontend/` with `npm install && npm run build` as the build command and serve `frontend/dist`. Set `VITE_API_BASE` to the backend’s public Render URL (e.g., `https://spur-backend.onrender.com`).
- **Shared configuration:** for multiple services, use a Render Environment Group so `OPENAI_MODEL`, `CORS_ORIGINS`, etc., stay in sync across deployments.

If you switch providers, keep the same env names but set `OPENAI_MODEL` to the provider-specific string and make sure the backend has access to that SDK (see _LLM notes_ below).

## Database setup (migrations & seeding)

- Persistence uses `better-sqlite3` and lives at `backend/data/chat.db` (or the path from `SQLITE_PATH`).
- When the backend boots it will:
  - `mkdir -p` the directory for the database file.
  - Run the embedded schema (tables `conversations` + `messages`). No external migration tool is required.
- Seeding test data is optional. You can:
  - Run the app once and send a few messages, or
  - Use the SQLite CLI (`sqlite3 backend/data/chat.db`) to insert sample rows via your own `.sql` script.
- To reset everything, delete the `.db` file and restart the backend—it will recreate tables automatically.

## Run locally (step-by-step)

1. **Install dependencies:** `npm install`
2. **Create env files:** copy the `.env.example` files and populate keys as described above.
3. **(Optional) Start Redis:** `redis-server` in another shell if you want caching.
4. **Launch both apps:** `npm run dev`
   - Backend: http://localhost:4000
   - Frontend: http://localhost:5173 (Vite dev server proxies `/chat` + `/api` to the backend)
5. **Visit the UI:** open http://localhost:5173 and start chatting.

Individual targets remain available via `npm run dev:backend` and `npm run dev:frontend`.

### Production-style build

```bash
npm run build
npm --workspace backend run start
npm --workspace frontend run preview  
```

Set `VITE_API_BASE` to your deployed backend URL when serving the frontend statically.

## Architecture overview

- **Backend layers**
  - `src/server.ts` wires Express, CORS, JSON parsing, Redis cache, and registers the `/chat` router plus `/api/health`.
  - `routes/chat.ts` handles REST endpoints and delegates to request-specific handlers.
  - `handlers/chat/create-message.ts` validates payloads, calls the chat model, and shapes API responses (also exports an AWS Lambda–style handler for portability).
  - `models/chat/generate-reply.ts` orchestrates conversation persistence, cache lookup, and OpenAI calls.
  - `lib/store.ts` is a tiny repository layer around SQLite (conversation + message CRUD).
  - `services/cache.ts` wraps Redis (or a no-op if `REDIS_URL` is unset) to keep the rest of the code cache-agnostic.
- **Frontend**
  - `frontend/src/app` contains the React SPA. The Vite dev server proxies API calls, so the UI just reads `VITE_API_BASE`.
  - State is local to the components—no global state library required for the simple chat flow.

## Interesting design decisions

- **Zero-migration SQLite:** schema creation happens on boot, so devs don’t need a migration CLI to get started. It keeps cold-start times tiny for serverless deploys.
- **Cache-as-optimization:** Redis is entirely optional; the `CacheClient` falls back to an in-memory noop so the backend keeps working without extra infrastructure.
- **Shared handler contract:** the chat handler is written once and reused both for the Express route and a potential Lambda deployment path, which keeps logic centralized.
- **Knowledge-base prompt stuffing:** policy snippets live in `backend/src/utils/constants.ts`, so updating the support playbook does not require code changes.

## LLM notes

- **Provider:** OpenAI’s Chat Completions API via the official `openai` SDK.
- **Model + params:** Default `gpt-4o-mini`, `temperature=0.4`, `max_tokens=350`. You can override via `OPENAI_MODEL`.
- **Prompting strategy:** Every generation prepends a system prompt that sets the Spur persona and injects the shipping/returns policy knowledge base, followed by the stored conversation history. The assistant is asked to stay under 120 words and cite policy facts.
- **Caching:** Replies are cached per conversation turn using a Redis key derived from session id + message count + sanitized user message to avoid extra OpenAI calls on retries.

## API overview

| Endpoint | Description |
| --- | --- |
| `GET /api/health` | Returns model info plus OpenAI/Redis readiness flags |
| `GET /chat` | Lists recent conversations (id, timestamps, last snippet) |
| `GET /chat/:sessionId` | Returns `{ sessionId, messages[] }` for the given conversation |
| `POST /chat/message` | Accepts `{ message: string, sessionId?: string }` and responds with `{ sessionId, reply }` |

Conversations + messages are stored in SQLite (`backend/data/chat.db`). Redis, when configured, caches recent LLM replies per conversation turn.

## Trade-offs & “If I had more time…”

- **Limited auth:** There is no authentication or rate limiting; adding per-user sessions or API keys would prevent abuse.
- **Single-tenant knowledge base:** The prompt is hard-coded. A richer version could load dynamic FAQs or product metadata from the DB.
- **SQLite only:** Works great locally, but production might need Postgres + migrations. Abstracting the store via an interface would ease swapping engines.
- **Minimal UI polish:** The SPA focuses on functionality. Additional UX (typing indicators, file uploads, agent handoff) would make the support experience feel richer.
