# FundForward

Development scaffold with Next.js, FastAPI, PostgreSQL and Redis. Only the landing page and AI health route are implemented. Database models are available for auth, profiles, KYC and campaigns. Application routes, cache integration, workflows, production configuration and remaining modules are placeholders.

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
