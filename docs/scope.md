# Scope & Priority

3-day take-home. A lightweight project tracker (Linear-style). Scope is managed
in feature chunks; each chunk gets its own deep-dive session at development time.

## Business values (pitch framing)

1. Operational efficiency
2. Process standardization
3. Organizational visibility
4. Data-informed decision-making

## Cross-cutting decisions

- **Identity (MVP):** "sign in as" user picker over seeded users, no password,
  stored in a cookie. All code resolves the current user through one function,
  so Google SSO later replaces only what's inside that function.
- **Status workflow:** one fixed, app-wide set — Open → In Progress → In Review
  → Verification → Done (Verification added in Chunk 3). Archived is a separate flag, not a status, so archiving keeps the
  task's last status intact for Insights.
- **Backend layering:** two layers. The *service* layer holds business logic
  (e.g. validating that an assignee is a team member); the *repository* layer
  holds data access (Prisma). Transport (Server Actions, route handlers, future
  MCP tools) is a thin wrapper over services.
- **Optimistic updates vs polling are separate concerns:** optimistic updates
  reflect the current user's own actions immediately; polling refreshes other
  users' changes to minimise conflicting actions.
- **Client data flow:** Server Actions invoked through TanStack Query
  mutations; one polled GET route handler for task reads; optimistic updates
  live in the TanStack cache. See `docs/adr/0001`.
- **Single workspace (MVP):** one seeded workspace, but modeled properly:
  Workspace is in the schema, teams belong to it, and URLs are workspace-scoped
  (e.g. `/w/[workspace]/team/[team]`). No selection screen. The app opens
  straight into the workspace's teams.
- **UI tooling:** Tailwind with `DESIGN.md` as the single source of truth for
  look and feel. shadcn/ui (Radix) for standard primitives (dialog, dropdown,
  combobox, tooltip, button, input), restyled via token mapping and component
  edits. Grids, task cards, quick-view sidebar, and Insights are custom.
  Components are added only when first needed (see `AGENTS.md`).
- **Running the app:** local-first: `docker compose` for Postgres plus a seed
  script. The seed is required (the user picker depends on seeded users) and
  starts minimal while the schema settles; a full demo seed (including weeks
  of status history) comes later. See `docs/chunks/01-foundation.md`.
  Deployment (e.g. Vercel + hosted Postgres) is a stretch goal.

## Feature chunks (priority order)

Each chunk gets its own deep-dive session at development time.

**Keyboard-first is a constraint as well as a chunk:** every interactive
element is keyboard-operable with a visible focus state from the start (native
elements and Radix). The shortcut registry and global shortcuts are Chunk 6.

**Rough schedule:** Day 1: chunks 1–2. Day 2: chunks 3–5. Day 3: chunks 6–7,
README, polish.

### 1. Foundation
**Design review (first step):** adapt `DESIGN.md` from a document-first legal
workspace to this project before building UI. Known gaps: a priority colour
spectrum (red → blue) that fits the palette and pairs colour with a label;
layout (left sidebar for navigation + quick-view vs. the spec's top bar and
right source column); content width for dense grids vs. the 1120px max;
task-tracker voice and copy; the app's own name and wordmark. Then generate
the Tailwind theme tokens from the updated `DESIGN.md`.

Project setup, Postgres via `docker compose`, schema (Workspace, Team, User,
membership, Task), service/repository skeleton, seed
script, "sign in as" picker, app shell with sidebar team navigation and
join/view team. *Everything else depends on it.*

### 2. Task core
Create (modal with protection against losing a draft), edit, status change,
all following the ADR-0001 data flow. Archive is deferred to its own backlog
ticket (GCAI-13). See `docs/chunks/02-task-core.md`.
*Serves: operational efficiency.*

### 3. Team Home — demo centerpiece
Backlog grid (a queue that fills left to right, top to bottom, ordered
by priority then points, coloured red → blue by priority), team
In Flight grid (a column per member × statuses), collapse/expand
sections, hover quick-view in the sidebar, selecting tasks to edit. See
`docs/chunks/03-team-home.md`.
*Serves: efficiency, standardization.*

### 4. Regression test suite & CI
Introduced deliberately *after* Team Home, once the UI and core functionality
have settled. Earlier code changes too fast for tests to pay off. From here on,
every chunk ships with tests.
- Service-layer tests (Vitest) against a real test Postgres.
- A few Playwright end-to-end smoke tests (e.g. create a task, change its
  status, see it move on Team Home).
- Both run in a CI pipeline (GitHub Actions) on push / PR.
*Serves: protects existing features from regressions as new ones land.*

### 5. Filters & saved views
One filter model shared by the grids (and the list view, if it lands), filter state in the URL, views saved
per user and Team. Also adds a fixed Task Type field (Feature, Bug, Chore).
See `docs/chunks/05-filters-and-saved-views.md`.
*Required feature; standardizes how teams look at work.*

### 6. Keyboard-first
Shortcuts for navigating, selecting, creating, changing status, and assigning;
shortcut help overlay. Builds the shortcut registry (deferred from Foundation).
See `docs/chunks/06-keyboard-first.md`.
*Required feature; operational efficiency.*

### 7. Team Insights — MVP, last in priority
- **Serves:** organizational visibility, data-informed decision-making.
- **Candidate metrics:** velocity (points completed per calendar week), current
  status distribution, cycle time (In Progress → Done).
- **Emphasis:** bottleneck visibility: where work piles up or stalls
  (time-in-status, aging tasks, per-assignee load).
- **Adds status transitions** (deferred from Chunks 1–2): the transition
  record, recording it on create and status change, and seeded history.
- **Not dependent on Sprints:** velocity is weekly.

## Out of scope

- Notifications
- Server-sent events / websockets
- Role-based authorization
- Join / leave / invite workspace
- Configurable / per-team status workflows (roadmap item)
- Sprints (velocity is weekly instead)
- Configurable / per-team point scales (Fibonacci only)
- Moving a task between teams
- Labels, due dates, sub-tasks, Markdown descriptions (Task Type is a
  single fixed field, not labels)

## Nice-to-haves (stretch, in priority order)

1. Client polling for near-real-time updates (cheap given ADR-0001)
2. Epics: light optional grouping of tasks with progress (% points Done);
   would give the app a "project" concept
3. Comments on tasks
4. Google SSO-only auth
5. MCP server for agent integration
6. Hosted deployment
7. Workspace selection screen / multiple workspaces in the UI
8. Command palette (⌘K)
9. Drag and drop on Team Home's grids (Chunk 3 ships quick-view
   transition actions instead)
10. List view toggle on Team Home (moved out of Chunk 3)
