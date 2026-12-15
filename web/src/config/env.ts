import { z } from "zod";

const settings = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  AUTH_URL: z.url({ protocol: /^https?$/ }),
  AUTH_SECRET: z.string().min(32),
  AUTH_GOOGLE_ID: z.string().trim().min(1),
  AUTH_GOOGLE_SECRET: z.string().trim().min(1),
  REDIS_URL: z.url({ protocol: /^rediss?$/ }).default("redis://127.0.0.1:6379"),
  AI_SERVICE_URL: z.url({ protocol: /^https?$/ }).default("http://127.0.0.1:8000"),
});

export function serverSettings() {
  const result = settings.safeParse(process.env);
  if (!result.success) {
    const names = result.error.issues.map(issue => issue.path.join("."));
    throw new Error("Check server environment variables: " + names.join(", "));
  }
  return result.data;
}
