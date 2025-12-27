import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import OpenAI from 'openai';
import { createChatRouter } from '@backend/src/routes/chat.ts';
import { store } from '@backend/src/lib/store.ts';
import { CacheClient } from '@backend/src/services/cache.ts';

dotenv.config();

const PORT = Number(process.env.PORT ?? 4000);
const MODEL = process.env.OPENAI_MODEL ?? 'gpt-4o-mini';

const app = express();
const allowedOrigins = process.env.CORS_ORIGINS?.split(',').map((value) => value.trim()) ?? [
  'http://localhost:5173',
  'http://localhost:5174',
];

app.use(
  cors({
    origin: allowedOrigins,
  }),
);
app.use(express.json({ limit: '1mb' }));

let openai: OpenAI | null = null;

if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
} else {
  console.warn(
    '[startup] OPENAI_API_KEY is missing. Chat endpoint will return 503 until a key is configured.',
  );
}
const cacheClient = new CacheClient(process.env.REDIS_URL);

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    model: MODEL,
    openaiReady: Boolean(process.env.OPENAI_API_KEY),
    cacheReady: cacheClient.isEnabled(),
    redisUrl: process.env.REDIS_URL ?? null,
  });
});

app.use(
  '/chat',
  createChatRouter({
    openai,
    model: MODEL,
    cache: cacheClient,
    store,
  }),
);

app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`[server] listening on http://localhost:${PORT}`);
});
