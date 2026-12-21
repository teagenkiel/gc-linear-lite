# Chunk 1: Foundation

Decisions from the Foundation deep-dive. Linear: GCAI-1. Vocabulary follows
`GLOSSARY.md`; cross-cutting decisions live in `docs/scope.md`.

## Done

- Design review and theme tokens (GCAI-8)
- Project structure, tooling, Docker Postgres, health check (GCAI-9)

## Schema

**Workspace**: name, slug (used in URLs).

**Team**: belongs to a Workspace; name; **Team Key**, a short code unique
within the workspace (e.g. `ENG`); a counter for the next Task number.

**User**: name (and whatever the picker needs to display).

**TeamMembership**: User ↔ Team, many-to-many.

**Task**:

| Field | Rule |
|---|---|
| team + number | Task Identifier (`ENG-101`); number assigned from the team's counter in the same transaction that creates the task; never changes |
| title | required, single line, max 200 chars |
| description | optional, plain text (no Markdown) |
| status | Open, In Progress, In Review, Done; default Open |
| priority | Urgent, High, Medium, Low, None; default None |
| points | 1, 2, 3, 5, 8, or unestimated (default); unestimated counts as 0 |
| assignee | optional; at most one; must be a Member of the task's team |
| creator | the user who created it |
| archivedAt | null unless archived |
| createdAt / updatedAt | timestamps |

Not modelled: status transitions (deferred to Chunk 7), labels, due dates,
sub-tasks, moving tasks between teams, configurable point scales.

## Team membership

Ungated. Any user can view any team and create or edit its tasks. Membership
decides only who can be an Assignee and who gets a column on the team
In Flight grid (Chunk 3). Join and Leave are one click each; leaving
unassigns nothing.

## Seed

Minimal, so it needs little upkeep while the schema settles:

- one Workspace: **"GC AI"**, slug `gc-ai`
- one Team, with one User who is a Member
- three Tasks

A full demo seed comes once the schema is stable.

## Sign in as

Kept as minimal as possible:

- No valid user cookie → redirect to `/sign-in`, which lists all users.
  Picking one sets an httpOnly cookie with the user id.
- A cookie for a user that no longer exists counts as signed out.
- Sign out (sidebar footer) clears the cookie; it is also how you switch users.
- `getCurrentUser()` is the only code that reads the cookie, so SSO can
  replace it later.

## URLs and app shell

- `/` → `/w/[workspaceSlug]` → the user's first team, or the first team if
  they belong to none.
- Team page: `/w/[workspaceSlug]/team/[teamKey]`, key lowercased
  (`/w/gc-ai/team/eng`). Unknown slug or key → 404.
- The app is named **Spectral**; the workspace is "GC AI".
- Sidebar (272px): wordmark; **Your teams**; **Browse teams** (others, with
  Join); current user with Sign out. Active team uses `accent-soft` and
  `aria-current="page"`. Team page header shows Join or Leave.
- Team page body is a placeholder; Chunk 2 adds a plain task list, Chunk 3
  the grids.
- The design specimen at `/` is removed.
- Deferred: the narrow-viewport sidebar drawer.

## Deferred out of this chunk

- **Status transitions** → Chunk 7.
- **Shortcut registry** → Chunk 6. Keyboard operability (native elements,
  Radix, visible focus) still applies everywhere.

## Tickets

| Linear | Ticket | Blocked by | Parallel with |
|---|---|---|---|
| GCAI-10 | Schema and minimal seed | — | — |
| GCAI-11 | Sign in as | GCAI-10 | GCAI-12 |
| GCAI-12 | App shell and team navigation | GCAI-10 | GCAI-11 |

GCAI-10 ships `getCurrentUser()` as a stub that returns the seeded user.
GCAI-11 replaces its body with the cookie lookup; GCAI-12 only calls it.
That shared seam is what lets GCAI-11 and GCAI-12 run in parallel.
