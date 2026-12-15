import Redis from "ioredis";
import { serverSettings } from "../config/env";

const shared = globalThis as typeof globalThis & { redis?: Redis };

export function redis() {
  if (!shared.redis || shared.redis.status === "end") {
    shared.redis = new Redis(serverSettings().REDIS_URL, {
      connectTimeout: 1500, commandTimeout: 2000, maxRetriesPerRequest: 1,
      retryStrategy: attempt => attempt <= 2 ? 200 : null,
    });
    shared.redis.on("error", () => console.warn("Redis connection unavailable"));
  }
  return shared.redis;
}
