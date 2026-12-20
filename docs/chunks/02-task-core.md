# Chunk 2: Task core

Decisions from the Task core deep-dive. Linear: GCAI-2. Vocabulary follows
`GLOSSARY.md`; cross-cutting decisions live in `docs/scope.md`; the client
data flow follows `docs/adr/0001`.

## Editing surface

- A Task is created and edited in the same modal dialog. Clicking a Task in
  the team page's list opens the dialog with its fields filled in.
- Chunk 3's grids and quick-view open the same dialog to edit.
- The edit dialog is addressable: opening a Task sets `?task=ENG-101` on the
  team page URL, so refresh reopens it and the link can be shared. Closing
  removes the param. An unknown identifier opens nothing. The create dialog
  has no URL. Keep this to a search-param hook; drop it if it grows.

## Task list (throwaway)

The team page gets a plain list, replaced by Chunk 3's grids. Keep its UI
as minimal as possible.

- Rows: Task Identifier, title, Status, Priority, Points (blank when
  Unestimated), Assignee. Plain text, no priority colours.
- Each row is focusable and opens the edit dialog (sets `?task=`) on click
  or Enter.
- Newest first (Task number descending). Empty state: "No tasks yet".
- No sorting, grouping, or pagination.
- Data comes through ADR-0001's GET route handler into TanStack Query; the
  mutations update that same query. No polling interval yet.

## Create flow

- "New task" primary button in the team page header. No shortcut until
  Chunk 6.
- Defaults: Status Open, Priority None, Unestimated, Unassigned. The current
  user is recorded as creator, not auto-assigned.
- On success: the dialog closes, the Task appears at the top of the list
  optimistically (placeholder identifier until the server returns the real
  Task Identifier), and focus returns to New task. No "create another", no
  toast.
- On server error: the dialog stays open with the draft intact, an inline
  error shows, and the optimistic row is rolled back.

## Saving

- Create and edit share one form. Edits are held as a local draft and saved
  together with an explicit Save (also ⌘Enter); nothing saves per field.
- Edit Save sends only the changed fields (react-hook-form `dirtyFields`);
  the update action takes a partial input and the service applies a partial
  update. Two users editing different fields don't clobber each other;
  editing the same field is last write wins. No conflict detection.
- Edit Save is optimistic: the changed fields go into the TanStack cache,
  the dialog closes, `?task=` is removed, and focus returns to the list row.
  On a server error the cache rolls back and the dialog reopens with the
  draft and an inline error.
- Draft protection is minimal: closing the dialog (Escape, click outside,
  close button) with unsaved changes asks for confirmation, and a
  `beforeunload` warning covers refresh and tab close. Same for create and
  edit. Drafts are not persisted (no `localStorage`).
- Forms use react-hook-form with a Zod schema (via `@hookform/resolvers`).
  The same Zod schema validates input in the Server Action.
- Status changes only through the Status field in the form (default Open on
  create). Other ways to change Status (row menus, grid drag, shortcuts)
  come in later chunks.
- Out of scope for now: persisting drafts across refreshes.
- Consequence for later chunks: one-step changes (Chunk 6 shortcuts for
  Status and Assignee, Chunk 3 quick actions) will need their own small
  mutations outside the form.

## Assignee

- The Assignee picker lists only current Members of the task's team, plus
  "Unassigned".
- If the stored Assignee has since left the team, ignore it: the Task keeps
  them and saving other fields still succeeds. The service checks membership
  only when the submitted Assignee differs from the stored one.

## Form controls and validation

- shadcn Dialog, AlertDialog (discard confirm), Select (Status, Priority,
  Points, Assignee), Input, Textarea, Button, restyled to `DESIGN.md`.
- Title: trimmed, 1–200 chars, single line, required. Description:
  optional plain text; empty is stored as null. The Zod schema lives in
  `src/lib` and is shared by the form and the Server Actions.

## Deferred out of this chunk

- **Archive and unarchive** → GCAI-13 (Backlog, not yet scheduled). The
  `archivedAt` column stays in the schema; this chunk never sets it.

## Tickets

| Linear | Ticket | Blocked by | Parallel with |
|---|---|---|---|
| GCAI-14 | Task list and read path | — | — |
| GCAI-15 | Create task | GCAI-14 | — |
| GCAI-16 | Edit task | GCAI-15 | — |

Serial on purpose: GCAI-15 adds optimistic rows to GCAI-14's query, and
GCAI-16 reuses GCAI-15's form and dialog.
