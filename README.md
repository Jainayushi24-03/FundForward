# FundForward

FundForward uses Next.js, FastAPI, PostgreSQL and Redis. Google sign-in, category seeding and the AI health route are implemented. Campaign and payment workflows are still under development.

## Local Docker setup

1. Start Docker Desktop or Docker Engine with Compose v2. Check with `docker compose version`.
2. In the repository root, run `cp .env.example .env` (PowerShell uses `Copy-Item .env.example .env`). Replace change_me with a new local password before first startup. PostgreSQL initializes the password only on an empty volume.
3. Run `docker compose config --quiet` and then `docker compose up -d --build`.
4. Run `docker compose ps`. Wait for PostgreSQL and Redis to be healthy. Open http://localhost:3000 and http://localhost:8000/health (expect {"status":"ok"}).
5. Check logs with `docker compose logs -f`. Rebuild after source edits using the startup command above.
6. Stop with `docker compose down`. The database volume persists.

## PostgreSQL and Prisma 7

Use Node 24 and a URL-safe local database password (e.g. random hex) for the Compose URL. From the root run `docker compose up -d postgres redis`. PostgreSQL listens on loopback port 5432. Compose supplies the internal database URL to web automatically.

In web, copy .env.example to .env.local only if missing. Set DATABASE_URL using the same password and preserve existing keys. Run these commands in web against your local development database.

```powershell
npm.cmd ci
npm.cmd run db:validate
npm.cmd run db:generate
npx.cmd prisma migrate deploy
```

To run the rollback-only integration test against a development database, use `node --env-file=.env.local --import tsx --test tests/integration/database.test.ts`.

The initial migration requires a database without conflicting tables. Review existing database history before deploying. The schema stores KYC review references, excludes identity document numbers, and blocks self-review. The application still needs to enforce reviewer and author permissions. Campaign goals default to INR.

## Seed categories and sign in

In web, after the migrations, run `npx.cmd prisma db seed`. This adds eight starter categories, skips existing names and slugs, and creates no users.

Keep DATABASE_URL in web/.env.local. Add AUTH_URL=http://localhost:3000, a random AUTH_SECRET, AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET. Register http://localhost:3000/api/auth/callback/google as the redirect URI for the Google web client. Keep the file private. Compose reads it when starting web and overrides DATABASE_URL for the Docker network.

Run `npm.cmd run dev` from web with PostgreSQL running. Open http://localhost:3000 and choose Sign in with Google. The first verified sign-in creates a donor. Auth.js uses database sessions and checks account status. To run web in Docker instead, use `docker compose up -d --build web` from the project root with Compose 2.24 or newer.

## Local readiness check

From the root run `docker compose up -d postgres redis ai-service`. Port 6379 is bound to loopback for local development. From web, run `npm.cmd ci`, `npx.cmd prisma generate` and `npm.cmd run dev` after the database and Google setup above.

- /api/health returns HTTP 200 when configuration, PostgreSQL, Redis and FastAPI pass, or 503 with boolean results. This checks the format of settings, not Google credentials.
- /api/categories caches the public list for 60 seconds with a database fallback.
- /dashboard/donor, /dashboard/fundraiser and /dashboard/admin require an active matching role. Check permissions in each new server action and API as well.
- For host development REDIS_URL and AI_SERVICE_URL default to loopback on ports 6379 and 8000. Compose overrides both.

Use `npx.cmd tsx --test tests/unit/access.test.ts` to run the role checks.
