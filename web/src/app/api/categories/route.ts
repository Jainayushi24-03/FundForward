import { z } from "zod";
import { prisma } from "../../../lib/prisma";
import { redis } from "../../../lib/redis";

const key = "fundforward:categories:v1";
const list = z.array(z.object({ id: z.string(), name: z.string(), slug: z.string() }));

export async function GET() {
  try {
    const cached = await redis().get(key);
    if (cached) return Response.json(list.parse(JSON.parse(cached)));
  } catch { /* Fall back to PostgreSQL when Redis is unavailable. */ }

  try {
    const rows = await prisma.category.findMany({ orderBy: { name: "asc" } });
    try { await redis().set(key, JSON.stringify(rows), "EX", 60); }
    catch { /* Cache writes are optional. */ }
    return Response.json(rows);
  } catch {
    return Response.json({ error: "Categories unavailable" }, { status: 503 });
  }
}
