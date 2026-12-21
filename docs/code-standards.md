# Code Standards

Coding conventions and structural rules for GC Linear Lite. Read alongside `AGENTS.md`, `GLOSSARY.md`, `DESIGN.md`, and `docs/adr/`.

## File structure and client/server division

Source under `src/` is grouped by layer, with a strict boundary between client/UI code and server data access (enforced by ESLint rules in `eslint.config.mjs` and the `server-only` package):

- `src/app/`: Next.js App Router pages, layouts, Server Actions, and route handlers. Transport only — thin wrappers over `src/server/services/`.
- `src/components/`: React UI components, organized by role:
  - `src/components/primitives/`: basic, reusable UI building blocks — both custom low-level primitives (e.g. `UserAvatar.tsx`, `SpectralMark.tsx`, `CollapsibleSection.tsx`) and shadcn/ui primitives restyled to `DESIGN.md` (e.g. `Button.tsx`, `Dialog.tsx`, `AlertDialog.tsx`, `Input.tsx`, `Select.tsx`, `Textarea.tsx`). Any reusable basic building-block component belongs here rather than directly under `src/components/`.
  - `src/components/forms/`: form components and dialog content (e.g. `SignInPicker.tsx`, `TaskForm.tsx`, `TaskDialogContent.tsx`, `SaveViewForm.tsx`).
  - `src/components/views/`: feature views and list/grid presentations (e.g. `AppSidebar.tsx`, `TeamTasksView.tsx`, `TaskList.tsx`).
- `src/providers/`: React context and client providers (e.g. `QueryProvider.tsx`, `TaskQuickViewProvider.tsx`).
- `src/hooks/`: React hooks, one hook per file with the filename matching the hook name (e.g. `src/hooks/useTaskQueryParam.ts`):
  - `src/hooks/queries/`: TanStack Query hooks (e.g. `src/hooks/queries/useTeamTasks.ts`).
  - `src/hooks/mutations/`: TanStack Query mutation hooks (e.g. `src/hooks/mutations/useCreateTask.ts`).
- `src/server/`: server-only code (`import "server-only"`):
  - `src/server/services/`: business logic and domain rules. Calls repositories; must never import `src/server/db.ts` or Prisma directly.
  - `src/server/repositories/`: Prisma data access and mapping functions that convert Prisma records into domain types. Prisma types must never leave this layer.
  - `src/server/db.ts`: the single Prisma client instance.
  - `src/server/env.ts`: Zod-validated server environment variables.
  - `src/server/generated/prisma/`: generated Prisma client (gitignored).
- `src/lib/`: shared client/server helpers and domain types.

`src/app/`, `src/components/`, `src/providers/`, and `src/hooks/` must never import `src/server/repositories/`, `src/server/db.ts`, `src/server/env.ts`, or Prisma directly. Always go through `src/server/services/`.

## Repository mapping functions

- Keep Prisma-to-domain mapping functions — both record mappers (e.g. `toTask`, `toTeam`, `toSavedView`) and column or JSON-to-domain mappers (e.g. `toTaskPoints`, `toTaskFilters`) — inside their repository file under `src/server/repositories/`.
- Name mapping functions `to<DomainType>` to match the domain type they return.
- Keep generic, reusable utilities (e.g. `filterValidItems`, `hasErrorCode`, `deduplicateTaskFilters`) in `src/lib/` rather than defining one-off helpers inside repositories or services.

## Validation and form boundaries

- **All form logic is strictly client-side.** Form state, form-specific types (e.g. `TaskFormValues`, `dirtyFields`), form naming conventions, and form-/field-level validation live exclusively in client code (`src/components/forms/`, `src/hooks/`) using React Hook Form with shared Zod schemas so submitted payloads are error-free. Never reference form concepts, form types, or form naming in `src/server/` or Server Actions.
- **Server validates domain schemas on entry and checks domain rules.** Validate incoming payloads immediately upon request entry against shared domain input schemas in `src/lib/schemas/` (e.g. `createTaskSchema`, `updateTaskSchema`), then enforce domain invariants and entity/membership existence checks in `src/server/services/`.
- **Server returns simple, specific errors.** On validation or domain failure, services return `{ ok: false, error: string }` with a specific message — do not build or pass per-field server error maps back to client forms.

## Types

- All shared and domain types live in `src/lib/types/`.
- Organize files by domain type — one file per domain concept (e.g. `src/lib/types/user.ts`, `src/lib/types/workspace.ts`, `src/lib/types/team.ts`, `src/lib/types/task.ts`).
- Always use `type` aliases (`export type User = { ... }`) instead of `interface` declarations across the codebase.
- Do not use TypeScript `enum` declarations. For enum-like type descriptions (`TaskStatus`, `TaskPriority`, etc.), define a `const` object with `as const` and extract a union type of its values sharing the same name:

```ts
export const UserRole = {
  Admin: "ADMIN",
  Editor: "EDITOR",
  Viewer: "VIEWER",
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];
```

## React components

- Component filenames must match the component's PascalCase name (e.g. `AlertDialog.tsx`, `TaskForm.tsx`).
- Define React components as arrow functions typed with `React.FC<Props>` (`const Component: React.FC<ComponentProps> = (...) => { ... }`). Fall back to a typed function declaration only when a component requires type parameters (generics) or is an async Next.js App Router entry point (`page.tsx`, `layout.tsx`).

```tsx
type TaskListProps = {
  teamId: string;
};

export const TaskList: React.FC<TaskListProps> = ({ teamId }) => {
  ...
};
```

## Dialogs

- **Use the single global dialog host (`DialogProvider` / `useDialog`).** Do not mount separate `<Dialog>` primitives inside feature views or form wrappers. Dispatch dialogs via `openDialog({ key, title, content, ... })` from `useDialog()`.
- **Always provide a unique dispatch `key`.** `DialogProvider` uses `key` as the React key on the rendered content so reopening resets inner state cleanly without manual `sessionKey` props, and exposes `activeDialogKey` and `isDialogOpenRef` as the single source of truth for mutual exclusion.
- **Let `DialogProvider` own focus restoration.** It captures `document.activeElement` on open and restores focus on close (marking the element with `data-restoring-focus` synchronously during focus so keyboard-navigation listeners can distinguish focus return from fresh `Tab` entry). Pass `returnFocusToRef` or `getReturnFocusElement` only when overriding the default.
- **Register unsaved-change guards via `registerBeforeClose(key, guard)`.** Form content that confirms discarding dirty drafts (e.g. `TaskDialogContent`) registers a close guard with `DialogProvider` (`guard(reason)` receives `"dismiss"` or `"replace"`, preventing silent replacement of dirty forms) and calls `closeDialog({ force: true, reason: "dismiss" })` once confirmed.

## Database migrations

- Treat Prisma migrations under `prisma/migrations/` as append-only once created.
- Never edit an existing `migration.sql` file in place after it has been applied (even on an unmerged branch). `prisma migrate deploy` (used by `pnpm bootstrap`) skips migration folder names already recorded in `_prisma_migrations`, leaving local databases out of sync with the schema.
- Always create a new forward migration with `pnpm prisma migrate dev --name <description>` for any schema or constraint change. Only squash migrations explicitly when requested, followed immediately by `pnpm db:reset`.
