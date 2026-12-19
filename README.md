# GC Linear Lite

A lightweight, keyboard-first project tracker where teams plan, assign, and track tasks.

## Prerequisites

- **Node.js 24** (pinned via `.nvmrc`)
- **pnpm 12** (pinned via `packageManager` in `package.json`)
- **Docker** (with Docker Compose)

## Local Setup

1. Copy the example environment file (defaults match `docker-compose.yml`):

   ```bash
   cp .env.example .env
   ```

2. Install dependencies, start Postgres, apply migrations, seed the database, and start the dev server:

   ```bash
   pnpm install && pnpm bootstrap && pnpm dev
   ```

3. Verify the app and database connection:
   - App: [http://localhost:3000](http://localhost:3000)
   - Health check: [http://localhost:3000/api/health](http://localhost:3000/api/health)

## Useful Scripts

| Script            | Description                                          |
| ----------------- | ---------------------------------------------------- |
| `pnpm dev`        | Start Next.js dev server (Turbopack)                 |
| `pnpm build`      | Build the production Next.js app                     |
| `pnpm start`      | Start the production server                          |
| `pnpm db:up`      | Start local Postgres (`docker compose up -d --wait`) |
| `pnpm db:migrate` | Apply Prisma migrations (`prisma migrate deploy`)    |
| `pnpm db:seed`    | Run `prisma/seed.ts`                                 |
| `pnpm db:reset`   | Reset local database and re-apply migrations         |
| `pnpm bootstrap`  | Run `db:up`, `db:migrate`, and `db:seed`             |
| `pnpm lint`       | Run `oxlint` (with typechecking) followed by ESLint  |
| `pnpm format`     | Format files with Prettier                           |
| `pnpm typecheck`  | Run `tsc --noEmit`                                   |
