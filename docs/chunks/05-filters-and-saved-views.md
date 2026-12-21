# Chunk 5: Filters & saved views

Decisions from the Filters & saved views deep-dive. Linear: GCAI-5.
Vocabulary follows `GLOSSARY.md`; cross-cutting decisions live in
`docs/scope.md`.

## New Task field: Task Type

- Every Task has a Task Type: Feature, Bug, or Chore. The set is fixed and
  app-wide, like Status (not configurable, not per team).
- It's a single fixed field, not labels. Labels stay out of scope.
- Required, defaulting to Feature. The create form preselects Feature; there
  is no "untyped" state. Existing data and the seed are backfilled.
- Shown everywhere: a Task Type select in the create/edit form (next to
  Priority and Points), icon and label in the quick-view, and a small muted
  icon on every card next to the Task Identifier, with the type name for
  screen readers. The icon must not compete with the Priority tint. Icons
  and any new tokens go into `DESIGN.md` first.

## Filter model

- Filterable fields: Assignee, Priority, Points, Task Type. Status and text
  search are not filters (Status is already the grids' structure).
- Each field allows several values. Assignee lists "Unassigned" plus the
  Team's Members by name, the current user first (as in Chunk 3's column
  order). There is no relative "Me" value. Points includes "Unestimated".
- Values within a field are OR'd; fields are AND'd (e.g. Type is Bug AND
  Priority is Urgent or High).
- Filters apply to both Team Home grids (in-progress and Backlog).
- On the in-progress grid, the Assignee filter decides which columns appear:
  only the selected Members get columns (selecting yourself gives a
  single-column personal board). Other filters only remove cards; Members' columns stay
  even when emptied. "Unassigned" matches no in-progress Task (started work
  always has an Assignee) but does match Backlog cards.
- A former Member in the filter state (from a saved view or a URL) is kept
  as is: they get no column (as in Chunk 3), Backlog cards still assigned to
  them still match, and the Assignee dropdown shows them checked under a
  muted "Former members" group so they can be unchecked. That group only
  appears when the filter state holds a former Member. Saved views are
  never rewritten when membership changes.

## Filter bar

- Sits in the Team Home header: the view dropdown at the far left, then
  four always-visible multi-select dropdowns in this order: Assignee,
  Priority, Points, Task Type.
- Each button shows its state: the field name when empty ("Priority"), the
  value when one is chosen ("Priority: Urgent"), a count when several are
  ("Priority: 2"). Options are checkbox items.
- A "Clear" button appears whenever any filter is set and resets to "All
  tasks".
- Built on shadcn/Radix dropdown menu with checkbox items, keeping Radix's
  keyboard behaviour.

## Saved views

- A saved view belongs to one user and one Team. It appears only on that
  Team's Team Home and only to its owner. No cross-team views.
- A saved view is a named set of filter values, nothing more. Selecting a
  view sets the filter state to its values; the filters then behave as if
  chosen by hand.
- Lives in the Team Home filter bar: a view dropdown at the far left,
  listing this Team's views for the current user, with the field filters
  to its right. The sidebar is unchanged.
- Changing a filter after selecting a view drops out of that view: the
  dropdown shows a **Custom** state whenever the filters don't match a
  saved view. There is no "modified view" marker and no in-place update.
- The active view is derived, not remembered: whenever the current filters
  equal a saved view's values (order-insensitive), the dropdown shows that
  view's name. Undoing a change brings the view back; refresh and shared
  links show the right name. With no filters set, it shows the built-in
  "All tasks", which can't be deleted.
- Two views can't have the same filter values ("Save view" only appears in
  the Custom state, which by definition matches no view).
- From the Custom state, the dropdown offers "Save view", which asks for a
  name and saves the current filters as a new view.
- Views can only be created and deleted; no rename or edit. Each view row
  in the dropdown has a trash-can icon button next to its name, which
  deletes the view immediately (no confirmation). It is keyboard-reachable
  with a visible focus state and an accessible label ("Delete view My
  bugs"). Deleting the active view leaves the filters as they are, so the
  dropdown falls to Custom.
- View names: trimmed, 1–50 characters, unique among the user's views for
  that Team.
- Opening Team Home without filters in the URL (e.g. from the sidebar)
  always shows "All tasks", selected in the dropdown. No last-used filters
  are remembered (no `localStorage`); the URL is the whole filter state.
- Section collapse state is not part of a view (it stays unpersisted, as
  in Chunk 3).

## Implementation defaults

- Filtering runs on the client over Chunk 2's team-tasks query (already
  every non-Done Task). No new read route.
- Saved views are stored in Postgres (`SavedView`: owner, Team, name,
  filter values) and saved/deleted through Server Actions and TanStack
  mutations per ADR-0001, optimistically.
- One shared Zod schema parses the filter state from the URL and validates
  stored views. Invalid URL values are ignored, not errors.
- Tests ship with each ticket (Chunk 4): service tests for Task Type and
  views, unit tests for filter matching and active-view derivation.

## Tickets

| Linear | Ticket | Blocked by | Parallel with |
|---|---|---|---|
| GCAI-22 | Task Type field | GCAI-18, GCAI-20 | GCAI-23 |
| GCAI-23 | Filter model and filter bar (Assignee, Priority, Points) | GCAI-18, GCAI-19 | GCAI-22 |
| GCAI-24 | Task Type filter | GCAI-22, GCAI-23 | GCAI-25 |
| GCAI-25 | Saved views | GCAI-23 | GCAI-24 |

GCAI-24 is split out so the filter bar doesn't wait on the schema change.
