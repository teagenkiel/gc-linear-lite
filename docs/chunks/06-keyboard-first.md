# Chunk 6: Keyboard-first

Decisions from the Keyboard-first deep-dive. Linear: GCAI-6. Vocabulary
follows `GLOSSARY.md`; cross-cutting decisions live in `docs/scope.md`.

## Goal

Everything on Team Home can be done quickly from the keyboard. Keys mirror
Linear wherever Linear has an equivalent; differences are noted below.

## Keys

| Key | Action |
|---|---|
| `←` `→` `↑` `↓` | Move the selection across both grids |
| `Enter` | Open the edit dialog for the current Task |
| `Esc` | Close the open menu or dialog, then the quick-view |
| `S` | Set Status |
| `P` | Set Priority |
| `Shift+P` | Set Points |
| `A` | Set Assignee |
| `T` | Set Task Type |
| `I` | Assign to me |
| `C` | New task |
| `F` | Filter launcher |
| `G` | Go to team |
| `?` | Shortcut help |

- No `J`/`K`: in Linear they only duplicate `↓`/`↑`.
- `Space` keeps its native button behaviour on a card (select/deselect). It
  is not listed as a shortcut.
- Points is `Shift+P` rather than Linear's estimate key; Task Type has no
  Linear equivalent.

## The current Task

- **Arrow keys move the selection.** Focus and selection travel together,
  so the quick-view always shows the Task you're on.
- **Shortcuts act on the Task the quick-view is showing:** the selected
  Task, otherwise the hovered one. Using a shortcut on a hovered card
  selects it first, so the target can't change if the mouse drifts.
- The selected Task still wins over hover (Chunk 3). This differs from
  Linear, where hovering always moves the highlight.
- With no current Task, the Task shortcuts do nothing.
- After `Esc` closes the quick-view, focus stays on the card with nothing
  selected. The next arrow press continues from that card.
- When a Task leaves the grid (e.g. moved to Done), the selection clears
  and the next arrow press continues from the nearest card.
- Mouse behaviour is unchanged: click selects, click again deselects.

## Arrow movement

- Movement follows what you see, not DOM order.
- `←` `→`: the next card in the same visual row, skipping empty cells. The
  In Flight grid stops at its edges. In the Backlog, which is a queue, `→`
  at the end of a row continues at the start of the next, and `←` reverses
  that.
- `↑` `↓`: the horizontally closest card in the next row that has cards.
  `↓` from the bottom of In Flight enters the Backlog; `↑` from the top of
  the Backlog goes back.
- Collapsed sections are skipped. The selected card scrolls into view.
- Starting point with nothing selected or focused: the hovered card if there
  is one, otherwise the first card in reading order (top-left In Flight
  card, or the first Backlog card if In Flight is empty).

## Tab order

- The grids are a single `Tab` stop (roving tabindex). `Tab` enters at the
  last current card, or the starting point above, and selects it. The next
  `Tab` leaves the grids.
- Section collapse buttons keep their own `Tab` stops.
- This replaces Chunk 3's card-by-card `Tab` order and GCAI-6's original
  "preview on focus" item.

## Field menus

Every Task field with a fixed set of values has a key that opens a menu.
Title and Description are free text and stay in the edit dialog.

| Field | Options, in order | Highlighted on open | Number keys |
|---|---|---|---|
| Status | Open, In Progress, In Review, Verification, Done | The next Status | `1`–`5` |
| Priority | Urgent, High, Medium, Low, None | Current value | `1`–`4`, `0` None |
| Points | 1, 2, 3, 5, 8, Unestimated | Current value | The value, `0` Unestimated |
| Assignee | Current user, other Members A–Z, Unassigned | Current value | None; type a name |
| Task Type | Feature, Bug, Chore | Current value | `1`–`3` |

- All menus are one shared picker built on the existing Dialog, centred on
  screen. The header is the Task Identifier and the action, e.g.
  "ENG-107 · Set priority".
- `↑` `↓` move the highlight; nothing changes until `Enter`. A number key
  picks and saves in one press. The current value is checked.
- Choosing a value saves optimistically and closes the menu. On failure it
  rolls back and the quick-view shows the error; the edit dialog does not
  open.
- `Esc` closes the menu with no change and keeps the Task selected.
- Afterwards focus returns to the card, following it if it moved cell.
- Status can move backward or skip steps.
- **Assignee rule:** moving an Unassigned Task past Open also assigns it to
  the current user, as Start does. If the current user isn't a Member, those
  options are disabled with "Assign someone to start" and the current Status
  is highlighted. Unassigned is disabled for In Flight Tasks.
- `I` assigns the current user with no menu. If they aren't a Member it
  changes nothing and shows a hint.

## Launchers

Both use the shared picker and hold no logic of their own.

- **`F`** lists Assignee (`A`), Priority (`P`), Points (`Shift+P`), Task
  Type (`T`), Saved views (`V`), and Clear filters (`C`). Choosing one closes
  the picker and opens that control's existing dropdown in the filter bar.
  Clear filters clears directly. Keep it light.
- **`G`** lists the user's teams, then the others, with the current Team
  marked. `1`–`9` jump directly. No two-key sequences.

## Discoverability

- `?` opens a read-only dialog generated from the registry, in three groups:
  Navigate, Change a Task, General.
- A "Shortcuts" button with a `?` keycap sits in the sidebar footer.
- Keycaps appear on New task (`C`) and in the selected Task's quick-view:
  Status `S`, Priority `P`, Points `⇧P`, Assignee `A`, Task Type `T`, Edit
  `Enter`. They use the existing `keycap` style in `DESIGN.md`.

## Registry

- A small custom registry with a single key listener. No new library, and
  keys are not customisable.
- Shortcuts are ignored while typing in a field, while any dialog or menu is
  open, and when `⌘`, `Ctrl`, or `Alt` is held.
- Real buttons keep their own `Enter` and `Space` behaviour.

## Implementation defaults

- No backend work: field menus save through the existing `useUpdateTask`,
  which already patches single fields optimistically and rolls back. The
  service already enforces the Assignee rule.

## Out of this chunk

- Tests. This is a deliberate exception to `docs/scope.md`'s "every chunk
  ships with tests", because Chunk 4 hasn't landed yet.
- Multi-select, command palette, undo, a section-collapse key, and clickable
  quick-view fields.

## Tickets

| Linear | Ticket | Blocked by | Parallel with |
|---|---|---|---|
| GCAI-26 | Shortcut registry and shared picker dialog (`C`, `G`) | — | — |
| GCAI-27 | Arrow-key movement and card keys | GCAI-26 | GCAI-28, GCAI-29 |
| GCAI-28 | Task field menus and assign to me | GCAI-26 | GCAI-27, GCAI-29 |
| GCAI-29 | Filter launcher, shortcut help and keycap hints | GCAI-26 | GCAI-27, GCAI-28 |

GCAI-29's quick-view keycaps advertise keys from GCAI-27 and GCAI-28, so
those hints should merge last.
