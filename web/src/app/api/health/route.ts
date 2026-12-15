import { prisma } from "../../../lib/prisma";
import { redis } from "../../../lib/redis";
import { aiHealthy } from "../../../lib/ai-client";
import { serverSettings } from "../../../config/env";

async function check(run: () => Promise<boolean>) {
  try { return await run(); } catch { return false; }
}

export async function GET() {
  const [config, postgres, cache, ai] = await Promise.all([
    check(async () => Boolean(serverSettings())),
    check(async () => { await prisma.$queryRaw`SELECT 1`; return true; }),
    check(async () => (await redis().ping()) === "PONG"),
    check(aiHealthy),
  ]);
  const ok = config && postgres && cache && ai;
  return Response.json({ ok, config, postgres, redis: cache, ai }, {
    status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" },
  });
}
