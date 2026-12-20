# AGENTS.md

GC Linear Lite: a lightweight, keyboard-first project tracker built as a 3-day take-home.

## Read first

- `docs/scope.md`: feature chunks, priority order, cross-cutting decisions, out-of-scope list. Don't build anything listed as out of scope or stretch unless asked.
- `docs/code-standards.md`: file structure, client/server layering, and TypeScript conventions. Follow these rules on every change.
- `docs/chunks/`: one doc per feature chunk, holding the decisions from its deep-dive. Read the current chunk's doc before working on it.
- `GLOSSARY.md`: domain vocabulary. Use its terms in code, UI copy, and conversation; avoid the terms it lists under _Avoid_.
- `docs/adr/`: architecture decisions and why. Don't "simplify" against an ADR without discussing it.

## Design

- `DESIGN.md` is the single source of truth for look and feel: colours, typography, spacing, radii, motion, elevation, voice, and component behaviour.
- Tailwind theme tokens (in the global stylesheet) are derived from `DESIGN.md`. Use tokens, not raw hex values or arbitrary sizes.
- Need a new token (e.g. a priority colour)? Add it to `DESIGN.md` first, then to the theme.
- Give the app its own name, wordmark, icons, and copy; `DESIGN.md` borrows a look and feel, not branding.

## Components

- Create or pull in a component **only when a feature first needs it**. Don't bulk-install shadcn components or build speculative ones.
- Standard primitives (dialog, dropdown menu, combobox, tooltip, button, input) come from shadcn/ui and are restyled to `DESIGN.md`, through the token mapping first and component edits second. Keep Radix's keyboard and accessibility behaviour intact.
- Product-specific UI (grids, task cards, quick-view sidebar, Insights) is custom, built with Tailwind and the same tokens.
- Every interactive component is keyboard-operable with a visible focus state (keyboard-first is a project-wide constraint).

## Forms & Validation

- **All form logic stays on the client.** Form state, form types (`*FormValues`, `dirtyFields`), form naming, and form-/field-level error validation live strictly on the client via React Hook Form and shared Zod schemas so payloads sent to the server are error-free.
- **The server validates domain input and returns simple errors.** Validate incoming payloads at request entry against shared domain input schemas in `src/lib/schemas/` (e.g. `createTaskSchema`, `updateTaskSchema`), enforce domain invariants and entity/membership checks in `src/server/services/`, and return a simple `{ ok: false, error: string }` on failure — never form types, form naming, or per-field UI error maps.
