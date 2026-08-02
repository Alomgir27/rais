import Redis from "ioredis";

type CacheStore = {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, mode?: string, ttlSeconds?: number): Promise<"OK" | null>;
  del(...keys: string[]): Promise<number>;
  quit(): Promise<"OK">;
};

class MemoryCache implements CacheStore {
  private store = new Map<string, { value: string; expiresAt?: number }>();

  async get(key: string): Promise<string | null> {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  async set(
    key: string,
    value: string,
    mode?: string,
    ttlSeconds?: number,
  ): Promise<"OK" | null> {
    const expiresAt =
      mode === "EX" && typeof ttlSeconds === "number"
        ? Date.now() + ttlSeconds * 1000
        : undefined;
    this.store.set(key, { value, expiresAt });
    return "OK";
  }

  async del(...keys: string[]): Promise<number> {
    let count = 0;
    for (const key of keys) {
      if (this.store.delete(key)) count += 1;
    }
    return count;
  }

  async quit(): Promise<"OK"> {
    this.store.clear();
    return "OK";
  }
}

const globalForRedis = globalThis as unknown as {
  redis: CacheStore | undefined;
};

function createRedis(): CacheStore {
  const url = process.env.REDIS_URL;
  if (!url) {
    console.warn("[redis] REDIS_URL missing — using in-memory Map fallback");
    return new MemoryCache();
  }

  try {
    const client = new Redis(url, {
      maxRetriesPerRequest: 1,
      lazyConnect: true,
      enableOfflineQueue: false,
    });

    client.on("error", (err) => {
      console.warn("[redis] connection error:", err.message);
    });

    return client as unknown as CacheStore;
  } catch (err) {
    console.warn("[redis] failed to init — using in-memory Map fallback", err);
    return new MemoryCache();
  }
}

export const redis = globalForRedis.redis ?? createRedis();

if (process.env.NODE_ENV !== "production") {
  globalForRedis.redis = redis;
}

export default redis;
