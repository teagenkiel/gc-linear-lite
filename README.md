# Rapture

A lightweight, keyboard-first project tracker for engineering teams. Tasks start in the Backlog at the bottom of the screen and rise to the top as they get done.

**📄 [Read the project report](REPORT.md)** for the design decisions, AI process, and lessons learned.

**🤖 [Browse the AI session logs](chat_transcripts)** for the exported coding sessions behind the project.

Built as a 3-day take-home for GC AI.

![Team Home for the Product team: Done collapsed at the top, the In Flight grid with a column per member, and the Backlog below, with cards coloured by priority](docs/images/team-home.png)

## Features

- **Team Home:** the whole team's work on one screen, in three collapsible sections: Done, In Flight, and Backlog.
- **In Flight grid:** a column per member and a row per status, so it's clear who is working on what.
- **Prioritized Backlog:** a queue ordered by priority, then points, with cards coloured red to blue by priority.
- **Quick-view:** hover over or select a task to see its details in the sidebar and move it to its next status.
- **Filters and saved views:** filter by assignee, priority, points, and task type. Filters live in the URL, so they can be shared.
- **Optimistic updates:** your changes show immediately and roll back if the server rejects them.

## Quick start

You'll need **Node.js 24**, **pnpm 12**, and **Docker** with Docker Compose.

```bash
cp .env.example .env
pnpm install
pnpm bootstrap   # start Postgres, apply migrations, load demo data
pnpm dev
```

Open [localhost:3000](http://localhost:3000) and pick a user to sign in as. There are no passwords. If something looks wrong, [/api/health](http://localhost:3000/api/health) checks the app and its database connection.

> [!WARNING]
> `pnpm bootstrap` and `pnpm db:seed` replace everything in the local database with the demo data.

## Keyboard shortcuts

Press `?` in the app to see this list.

| Key             | Action                                |
| --------------- | ------------------------------------- |
| `←` `→` `↑` `↓` | Move between tasks                    |
| `1` `2` `3`     | Toggle Done, In Flight, Backlog       |
| `G`             | Go to team                            |
| `C`             | New task                              |
| `Enter`         | Edit task                             |
| `S`             | Set status                            |
| `P`             | Set priority                          |
| `Shift+P`       | Set points                            |
| `A`             | Set assignee                          |
| `I`             | Assign to me                          |
| `T`             | Set task type                         |
| `Esc`           | Close the menu, dialog, or quick-view |

## How it's built

Next.js, React, and TypeScript, with Postgres and Prisma for data, TanStack Query for client state, and Tailwind with [shadcn/ui](https://github.com/shadcn-ui/ui) for the UI. The shadcn/ui components (built on Radix) are restyled to match the [design system](DESIGN.md).

```
src/
  app/          Pages, Server Actions, and route handlers (thin wrappers over services)
  components/   Primitives, forms, and feature views
  hooks/        Queries, mutations, and keyboard behaviour
  providers/    Dialogs, shortcuts, quick-view, and query client
  lib/          Shared types, schemas, and pure helpers
  server/       Services (business rules) and repositories (data access)
prisma/         Schema, migrations, and demo data
```

Reads go through a GET route into one TanStack Query cache. Changes go through Server Actions, which update that same cache. [ADR 0001](docs/adr/0001-server-actions-through-tanstack-mutations.md) explains why.

## Known gaps

- **No automated tests or CI yet.** Checks are type checking, linting, and code review.
- **No live updates.** Other people's changes appear when the data is next refetched.
- **Team Insights** (velocity, cycle time, bottlenecks) was planned but not built.
- **Sign-in is for demos only.** Anyone can sign in as any seeded user.

## Documentation

| Document                                 | What's in it                                 |
| ---------------------------------------- | -------------------------------------------- |
| [Report](REPORT.md)                      | Design decisions, process, and lessons       |
| [Scope](docs/scope.md)                   | Priorities, decisions, and what was left out |
| [Feature docs](docs/chunks)              | Detailed decisions for each feature          |
| [Glossary](GLOSSARY.md)                  | Shared vocabulary                            |
| [Design system](DESIGN.md)               | Colours, typography, and components          |
| [Code standards](docs/code-standards.md) | Structure and conventions                    |
| [AI session logs](chat_transcripts)      | Exported coding sessions                     |

## Scripts

| Script            | Description                                    |
| ----------------- | ---------------------------------------------- |
| `pnpm dev`        | Start the dev server                           |
| `pnpm build`      | Build for production                           |
| `pnpm start`      | Run the production build                       |
| `pnpm bootstrap`  | Start Postgres, migrate, and seed              |
| `pnpm db:up`      | Start Postgres                                 |
| `pnpm db:migrate` | Apply migrations                               |
| `pnpm db:seed`    | Replace local data with the demo data          |
| `pnpm db:reset`   | Drop the local database and reapply migrations |
| `pnpm lint`       | Run Oxlint, then ESLint                        |
| `pnpm typecheck`  | Check types                                    |
| `pnpm format`     | Format with Prettier                           |
