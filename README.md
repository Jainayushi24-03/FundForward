# FundForward

Development scaffold with Next.js, FastAPI, PostgreSQL and Redis. Only the landing page and AI health route are implemented. Database and cache integration, workflows, production configuration and remaining modules are placeholders.

## Local Docker setup

1. Start Docker Desktop or Docker Engine with Compose v2. Check with `docker compose version`.
2. In the repository root, run `cp .env.example .env` (PowerShell uses `Copy-Item .env.example .env`). Replace change_me with a new local password before first startup. PostgreSQL initializes the password only on an empty volume.
3. Run `docker compose config --quiet` and then `docker compose up -d --build`.
4. Run `docker compose ps`. Wait for PostgreSQL and Redis to be healthy. Open http://localhost:3000 and http://localhost:8000/health (expect {"status":"ok"}).
5. Check logs with `docker compose logs -f`. Rebuild after source edits using the startup command above.
6. Stop with `docker compose down`. The database volume persists.
