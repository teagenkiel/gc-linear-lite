# Chunk 3: Team Home

Decisions from the Team Home deep-dive. Linear: GCAI-3. Vocabulary follows
`GLOSSARY.md`; cross-cutting decisions live in `docs/scope.md`; editing
reuses Chunk 2's task dialog (`docs/chunks/02-task-core.md`).

## Goal

The point of the grids is that the whole team's work is visible in a small
pane **without scrolling**. Packing the Backlog toward the top and keeping
cards small and fixed-width serve that. Section scrolling is a fallback for
unusually large teams, not the expected state.

## Sections

- Status alone decides which section a Task is in. Every non-archived Task
  that isn't Done appears in exactly one section.
- **In Flight grid** (the top half of Team Home, above the Backlog):
  **one column per Member**, headed by the Member's avatar and name, so the
  column count varies by team. **Rows are Statuses**, always shown, stacked
  bottom-up so work rises as it advances: In Progress at the bottom, In
  Review above it, Verification at the top. Three rows always; no Done
  row.
- **Backlog grid:** every Task with Status Open, assigned or not.
- **Done Tasks are not shown on the grids.** A Verification Task has a
  "Complete" action that moves it to Done, which takes it off the grid.
- Tasks move through the Statuses from the quick-view (see Transitions).
- Consequence for Chunk 5: the Assignee filter applies to the Backlog grid
  too, not just the In Flight grid.

## New Status: Verification

- The fixed workflow becomes Open → In Progress → In Review → Verification
  → Done, for every team (still not configurable).
- Needs: a Prisma enum value plus migration, the label in
  `src/lib/types/task.ts`, a `status-verification-*` hue in `DESIGN.md`
  (outside the priority spectrum and distinct from the other four) and then
  in the theme, and the seed. Chunk 2's Status picker gets it for free.

## Rule: started work has an Assignee

- A Task whose Status is anything other than Open (In Progress, In Review,
  Verification, Done) must have an Assignee. Only Open Tasks may be
  Unassigned.
- Enforced in the task service (create, update, and the one-step
  transition), so every transport gets it. The shared Zod schema mirrors it
  for the form's inline error.
- Follows that no Unassigned column exists on the In Flight grid.
- Existing data and the seed must satisfy the rule.
- **Start assigns you:** on an Unassigned Open Task, Start sets the current
  user as Assignee and moves it to In Progress in one step. An existing
  Assignee is kept. If the current user isn't a Member and the Task is
  Unassigned, Start is disabled with the hint "Assign someone to start".
- In the edit dialog, a Status past Open with no Assignee shows an inline
  error on the Assignee field ("Assign someone before starting work"); the
  form never auto-assigns.

## In Flight grid columns

- Every current Member of the team has a stable column, including Members
  with no In Flight work. No Unassigned column.
- Column order: the current user first, then the other Members
  alphabetically by name. If the current user isn't a Member, all columns
  are alphabetical.
- Several Tasks in the same cell (one Member, one Status) sit **side by
  side horizontally**, not stacked, in the Backlog's queue order (Priority,
  then Points, then oldest first).
- A column is as wide as its widest cell (e.g. 4 cards In Progress makes
  that Member's column 4 cards wide in every row). Nothing is hidden; a
  wide column signals someone with a lot in flight.
- Each section's body is its own scroll container, so a wide grid scrolls
  inside the section rather than the page.
- A former Member gets no column. If they still hold started Tasks after
  leaving, those Tasks simply don't appear on the grid (no special
  handling).

## Backlog grid layout

- Not a Priority × Points matrix. The Backlog grid is a **queue**: cards
  flow left to right and wrap top to bottom, packed toward the top with no
  gaps.
- Order is Priority first (highest at top left), then Points ascending
  within the same Priority. A row can hold more than one Priority; the next
  Priority simply continues after the last card of the one before.
- Full order: Priority Urgent → High → Medium → Low → None; within a
  Priority, Points 1 → 2 → 3 → 5 → 8 → Unestimated (unknown size goes
  last); ties oldest first (Task number ascending).

## Collapse and expand

- Each section (In Flight grid, Backlog grid) has a header with a chevron
  that collapses or expands it: a button with `aria-expanded`, toggled by
  click, Enter, or Space. Both start expanded.
- Kept as light as possible: the state is not persisted (refresh expands
  both). Remembering it is left to Chunk 5's saved views.

## Small details

- Cards are a fixed, compact width, the same in both grids. The Backlog
  queue wraps to as many cards per row as fit (CSS `auto-fill`), reflowing
  on resize.
- Hover shows the quick-view after ~50ms; keyboard focus shows it at once.
- Empty states: empty Backlog says "No open tasks"; an empty In Flight
  cell is blank; a team with no Members shows "No members yet".
- Keyboard: no shortcuts in this chunk (Chunk 6). Cards are native-focusable
  in Tab order (In Flight grid column by column, then the Backlog in
  queue order) and Enter or Space selects, to meet the keyboard-operable
  constraint. *Replaced by Chunk 6: the grids are one Tab stop, arrows move
  the selection, and Enter opens the edit dialog.*
- Data: both grids read Chunk 2's team-tasks query with Done Tasks left
  out. No polling.

## Cards

- Minimal, compact square tiles (`task-card-size`): Task Identifier
  (`mono-sm`), title, and a small Points figure (blank when Unestimated).
- Priority is shown by colour only on the card: a solid `priority-*-accent`
  fill along the red-to-blue diverging spectrum (`on-primary` text on deep
  stops and `None`, `on-surface` text on light middle stops; no left stripe
  and no visible Priority badge; the label is available to screen readers
  and shown in the quick-view).
- Backlog cards show a small Assignee avatar when the Task has one. On the
  In Flight grid, Status and Assignee are implied by row and column.

## Selection and quick-view

- Clicking or pressing a card selects it, and the selected Task stays open
  in the sidebar quick-view (pinned) instead of following the hover.
- With nothing selected, hovering or focusing a card shows its quick-view
  after a short intent delay (`DESIGN.md`); otherwise the sidebar shows team
  navigation.
- **The pinned Task wins over hover:** while a Task is selected, hovering
  other cards doesn't change the quick-view. Clicking another card moves the
  selection. Deselect with Escape (only when no dialog is open), the
  quick-view's close (×) button, or clicking the selected card again.
- Cards stay as clean as possible: no action buttons on the card.
- The quick-view is the one place for actions on the selected Task: the
  forward Status action (see Transitions) and an "Edit" button that opens
  Chunk 2's edit dialog. Clicking a card no longer opens the dialog
  directly (this replaces Chunk 2's "the grids open the same dialog").
- The URL behaviour is unchanged from Chunk 2: `?task=` means the edit
  dialog is open. Selection is not stored in the URL; refresh clears it.

## Transitions

- The quick-view holds a single forward action that moves the Task to its
  next Status: Open → In Progress → In Review → Verification → Done
  ("Complete").
- It is a one-step mutation separate from the edit form (as the Chunk 2 doc
  anticipated). Chunk 6's status shortcut opens a Status menu instead of
  reusing it.
- The forward action is optimistic: the card moves at once via the TanStack
  cache; on a server error it rolls back and the quick-view shows an inline
  error.
- The selection follows the Task: it stays selected, is scrolled into view
  in its new place (keyboard focus moves with it), and the quick-view shows
  its new Status and next action, so it can be advanced again.
- After "Complete" the Task leaves the grid, the selection clears, and the
  sidebar returns to navigation.
- Drag and drop is out of this chunk: it's a stretch item in `docs/scope.md`.

## Out of this chunk

- Drag and drop (stretch).
- List view toggle (stretch).
- Chunk 2's throwaway `TaskList` is removed from Team Home but the
  component is kept in the codebase (for the stretch list view). Done Tasks
  have no place on Team Home for now; they stay reachable via `?task=`.

## Tickets

| Linear | Ticket | Blocked by | Parallel with |
|---|---|---|---|
| GCAI-17 | Verification Status and the Assignee rule | — | GCAI-18 |
| GCAI-18 | Team Home shell, Task card and Backlog grid | — | GCAI-17 |
| GCAI-19 | In-progress grid | GCAI-17, GCAI-18 | GCAI-20 |
| GCAI-20 | Quick-view, selection and Edit | GCAI-18 | GCAI-19 |
| GCAI-21 | Forward Status action | GCAI-17, GCAI-19, GCAI-20 | — |

Until GCAI-20 lands, GCAI-18's cards open the edit dialog on click so
editing stays reachable.
