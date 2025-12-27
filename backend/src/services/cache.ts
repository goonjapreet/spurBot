import { Redis } from 'ioredis';

type RedisClient = Redis;

export class CacheClient {
  #client: RedisClient | null = null;

  constructor(redisUrl?: string) {
    if (redisUrl) {
      this.#client = new Redis(redisUrl, {
        lazyConnect: true,
        enableOfflineQueue: false,
      });

      this.#client.on('error', (error: unknown) => {
        if ((error as NodeJS.ErrnoException)?.code === 'ECONNREFUSED') {
          console.warn('[redis] connection refused; continuing without cache');
          this.#client?.disconnect();
          this.#client = null;
          return;
        }

        console.error('[redis] connection error', error);
      });

      this.#client.connect().catch(() => {
        console.warn('[redis] initial connect failed, disabling cache');
        this.#client = null;
      });
    }
  }

  isEnabled() {
    return Boolean(this.#client);
  }

  async get(key: string): Promise<string | null> {
    if (!this.#client) return null;
    return this.#client.get(key);
  }

  async set(
    key: string,
    value: string,
    ttlSeconds: number = 120,
  ): Promise<void> {
    if (!this.#client) return;
    await this.#client.set(key, value, 'EX', ttlSeconds);
  }
}
