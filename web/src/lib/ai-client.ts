import { serverSettings } from "../config/env";

export async function aiHealthy() {
  const response = await fetch(new URL("/health", serverSettings().AI_SERVICE_URL), {
    cache: "no-store", signal: AbortSignal.timeout(2500),
  });
  return response.ok && (await response.json()).status === "ok";
}
