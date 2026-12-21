# Conversation Transcript — GCAI-26 through GCAI-29 Keyboard-first Implementation & Global DialogProvider Refactor (PRs #26–#30)

- **Date:** 2026-12-20 to 2026-12-21
- **Tool:** Antigravity CLI
- **Conversation ID:** `8d2ddb19-3104-4ab1-9892-2ebdcfee7aa6`

---

## User (2026-12-21T03:53:01Z)

Pull down the next chunk of linear tickets, for the keyboard-first work

<details><summary>Tool calls</summary>

- `read_file`: `docs/scope.md`
- `read_file`: `GLOSSARY.md`
- `read_file`: `/Users/teagenkiel/.gemini/antigravity-cli/mcp/linear/list_issues.json`
- `read_file`: `/Users/teagenkiel/.gemini/antigravity-cli/mcp/linear/list_projects.json`
- `run_command` (List documentation directories): `ls -la docs/ docs/chunks/ docs/adr/`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `docs/chunks/06-keyboard-first.md`
- `read_file`: `docs/code-standards.md`
- `linear/list_projects`: `{"includeMilestones":true}`
- `linear/list_issues`: `{"fields":["id","title","description","status","statusType","priority","estimate","labels","project","projectMilestone","parentId","url"],"limit":100}`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `/Users/teagenkiel/.gemini/antigravity-cli/mcp/linear/get_issue.json`
- `run_command` (Check git status, log, and root files): `git status && git log -n 10 --oneline && ls -la`
- `read_file`: `/Users/teagenkiel/.gemini/antigravity-cli/brain/8d2ddb19-3104-4ab1-9892-2ebdcfee7aa6/.system_generated/steps/11/output.txt`

</details>

<details><summary>Tool calls</summary>

- `linear/get_issue`: `{"id":"GCAI-6","includeRelations":true}`
- `linear/get_issue`: `{"id":"GCAI-26","includeRelations":true}`
- `linear/get_issue`: `{"id":"GCAI-27","includeRelations":true}`
- `linear/get_issue`: `{"id":"GCAI-28","includeRelations":true}`
- `linear/get_issue`: `{"id":"GCAI-29","includeRelations":true}`
- `run_command` (List docs/specs and chat_transcripts): `ls -la docs/specs/ chat_transcripts/`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `chat_transcripts/2026-12-20-1923-gcai-22-to-25-filters-and-saved-views-implementation.md`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `/Users/teagenkiel/.gemini/antigravity-cli/mcp/linear/list_comments.json`

</details>

<details><summary>Tool calls</summary>

- `linear/list_comments`: `{"issueId":"GCAI-6"}`
- `linear/list_comments`: `{"issueId":"GCAI-26"}`
- `linear/list_comments`: `{"issueId":"GCAI-27"}`
- `linear/list_comments`: `{"issueId":"GCAI-28"}`
- `linear/list_comments`: `{"issueId":"GCAI-29"}`

</details>

Here is the next chunk of `ready-for-agent` tickets in Linear (`gc-linear-lite`), all under **[GCAI-6](https://linear.app/evenkeeled/issue/GCAI-6/chunk-6-keyboard-first) — Chunk 6: Keyboard-first** (full design decisions in [06-keyboard-first.md](file:///Users/teagenkiel/workspace/gc-linear-lite/docs/chunks/06-keyboard-first.md)):

### Dependency order

```
GCAI-26 (Shortcut registry & shared picker dialog)
   ├──▶ GCAI-27 (Arrow-key movement & card keys)
   ├──▶ GCAI-28 (Task field menus & assign to me)
   └──▶ GCAI-29 (Filter launcher, shortcut help & keycap hints)
```

`GCAI-26` is unblocked and must land first; `GCAI-27`, `GCAI-28`, and `GCAI-29` can run in parallel afterward. Note that `GCAI-29`'s quick-view keycap hints advertise keys from `GCAI-27` and `GCAI-28`, so those hints should merge last. (No tests in this chunk since Chunk 4 hasn't landed yet.)

---

### 1. [GCAI-26](https://linear.app/evenkeeled/issue/GCAI-26/shortcut-registry-and-shared-picker-dialog) — Shortcut registry and shared picker dialog
- **Status:** Backlog | **Unblocked** (blocks `GCAI-27`, `GCAI-28`, `GCAI-29`)
- **Branch:** `teagenkiel/gcai-26-shortcut-registry-and-shared-picker`
- **Acceptance criteria:**
  - Small custom shortcut registry with a single key listener (no new library). Entries include `key`, `label`, and `group` (`Navigate`, `Change a Task`, `General`).
  - Ignored while typing in a field, while any dialog or menu is open, or when `⌘`/`Ctrl`/`Alt` is held.
  - Shared picker built on the existing `Dialog` (centred, header + single-choice list): `↑`/`↓` highlight without choosing until `Enter`, optional number/letter instant-pick keys, checked current value, disabled options with reason, caller-specified initial highlight, type-to-jump matching, `Esc` closes without choosing, accessible roles/names & visible focus.
  - Prove both with `C` (New task, respecting the existing in-flight create guard in `TeamTasksView`) and `G` (Go to team picker from `AppSidebar`: user's teams first, others after, current Team marked, `1`–`9` direct jump).

### 2. [GCAI-27](https://linear.app/evenkeeled/issue/GCAI-27/arrow-key-movement-and-card-keys) — Arrow-key movement and card keys
- **Status:** Backlog | **Blocked by:** `GCAI-26`
- **Branch:** `teagenkiel/gcai-27-arrow-key-movement-and-card-keys`
- **Acceptance criteria:**
  - `←`/`→` move within the visual row (skipping empty cells; In Flight stops at edges; Backlog wraps between rows). `↑`/`↓` move to the horizontally closest card in the next non-empty row across both grids. Pure movement function over rendered card positions; skips collapsed sections and optimistic/unsaved cards; scrolls selected card into view.
  - Focus and selection travel together (non-toggling `pinTask` in `TaskQuickViewProvider`). Starting point when nothing is selected/focused: hovered card, else first card in reading order.
  - Roving `tabindex` makes both grids a single `Tab` stop (section collapse buttons keep their own stops).
  - `Enter` opens edit dialog (closing returns focus to the card, replacing `getEditReturnFocusElement`'s quick-view Edit preference).
  - `Esc` closes open menu/dialog first, then quick-view (focus stays on the card, deselected; next arrow continues from it). Closing quick-view via `×` also returns focus to the card.
  - When a Task leaves the grid, selection clears and next arrow continues from nearest card. `Space`, mouse clicks, and real buttons keep native behaviour.

### 3. [GCAI-28](https://linear.app/evenkeeled/issue/GCAI-28/task-field-menus-and-assign-to-me) — Task field menus and assign to me
- **Status:** Backlog | **Blocked by:** `GCAI-26`
- **Branch:** `teagenkiel/gcai-28-task-field-menus-and-assign-to-me`
- **Acceptance criteria:**
  - Field pickers on the current Task (selected, else hovered — selecting it first; no-op if none), using the shared picker with header e.g. `"ENG-107 · Set priority"` and current value checked:
    - `S` **Status**: Open, In Progress, In Review, Verification, Done (initial highlight: next Status; keys `1`–`5`)
    - `P` **Priority**: Urgent, High, Medium, Low, None (current; `1`–`4`, `0`)
    - `Shift+P` **Points**: 1, 2, 3, 5, 8, Unestimated (current; point value, `0`)
    - `A` **Assignee**: Current user, other Members A–Z, Unassigned (current; type a name)
    - `T` **Task Type**: Feature, Bug, Chore (current; `1`–`3`)
  - Optimistic save via existing `useUpdateTask` (no backend changes). Closes menu and returns focus to card (following it via `notifyTaskMoved`). On error, rolls back and shows error in quick-view (not reopening the edit dialog).
  - Moving an Unassigned Task past Open patches `status` + `assigneeId` (current user) together; if current user isn't a Member, started statuses are disabled with `"Assign someone to start"` and current Status is highlighted. Unassigned is disabled for In Flight Tasks. Moving to Done clears selection.
  - `I` assigns to current user immediately (no menu); if not a Member, no-op with a hint.

### 4. [GCAI-29](https://linear.app/evenkeeled/issue/GCAI-29/filter-launcher-shortcut-help-and-keycap-hints) — Filter launcher, shortcut help and keycap hints
- **Status:** Backlog | **Blocked by:** `GCAI-26`
- **Branch:** `teagenkiel/gcai-29-filter-launcher-shortcut-help-and-keycap`
- **Acceptance criteria:**
  - **Filter launcher (`F`):** opens shared picker with Assignee (`A`), Priority (`P`), Points (`Shift+P`), Task Type (`T`), Saved views (`V`), Clear filters (`C`). Choosing one closes the picker, waits for dialog close/focus return, and opens the corresponding filter bar dropdown (or clears directly).
  - **Shortcut help (`?`):** read-only dialog generated from the registry in 3 groups (`Navigate`, `Change a Task`, `General`), excluding `Space`. Also triggered by a `"Shortcuts"` button with `?` keycap in the sidebar footer.
  - **Keycap hints:** `DESIGN.md` `keycap` style (without changing accessible names) on New task (`C`) and the selected Task's quick-view: Status `S`, Priority `P`, Points `⇧P`, Assignee `A`, Task Type `T`, Edit `Enter`.

---

How would you like to proceed — start with **GCAI-26** now, or plan/execute the full chunk?

## User (2026-12-21T03:55:02Z)

Let's plan and execute the full chunk.

<details><summary>Tool calls</summary>

- `read_file`: `chat_transcripts/2026-12-20-1923-gcai-22-to-25-filters-and-saved-views-implementation.md`
- `read_file`: `DESIGN.md`
- `read_file`: `package.json`
- `run_command` (List all source files): `find src -type f | sort`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `src/app/w/[workspaceSlug]/layout.tsx`
- `read_file`: `src/app/w/[workspaceSlug]/team/[teamKey]/page.tsx`
- `read_file`: `src/providers/TaskQuickViewProvider.tsx`
- `read_file`: `src/components/views/AppSidebar.tsx`
- `read_file`: `src/components/views/TeamTasksView.tsx`
- `read_file`: `src/components/views/TaskQuickView.tsx`
- `read_file`: `src/components/primitives/Dialog.tsx`
- `read_file`: `src/app/globals.css`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `src/components/views/TaskCard.tsx`
- `read_file`: `src/components/views/InFlightGrid.tsx`
- `read_file`: `src/components/views/BacklogGrid.tsx`
- `read_file`: `src/components/views/TeamFilterBar.tsx`
- `read_file`: `src/components/views/FilterMultiSelect.tsx`
- `read_file`: `src/components/views/SavedViewControl.tsx`
- `read_file`: `src/components/views/SavedViewSelector.tsx`
- `read_file`: `src/hooks/mutations/useUpdateTask.ts`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `src/lib/types/task.ts`
- `read_file`: `src/lib/tasks/transitions.ts`
- `read_file`: `src/components/primitives/CollapsibleSection.tsx`
- `read_file`: `src/components/forms/TaskDialog.tsx`
- `read_file`: `src/lib/tasks/presentation.ts`
- `read_file`: `src/components/primitives/DropdownMenu.tsx`
- `read_file`: `/Users/teagenkiel/.agents/skills/frontend-ui-engineering/SKILL.md`
- `read_file`: `/Users/teagenkiel/.agents/skills/git-workflow-and-versioning/SKILL.md`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `eslint.config.mjs`
- `read_file`: `oxlint.config.ts`
- `read_file`: `src/components/primitives/Button.tsx`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Check recent pull requests): `gh pr list --state all --limit 10`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `src/components/primitives/AlertDialog.tsx`
- `read_file`: `src/components/primitives/Select.tsx`
- `read_file`: `src/server/services/tasks.ts`
- `read_file`: `src/components/forms/TaskForm.tsx`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `src/lib/schemas/task.ts`
- `read_file`: `/Users/teagenkiel/.gemini/antigravity-cli/mcp/linear/save_issue.json`
- `read_file`: `/Users/teagenkiel/.gemini/antigravity-cli/mcp/linear/list_issue_statuses.json`

</details>

<details><summary>Tool calls</summary>

- `update_steps`: 5 steps
- `run_command` (Create GCAI-26 feature branch): `git checkout -b teagenkiel/gcai-26-shortcut-registry-and-shared-picker`
- `linear/save_issue`: `{"id":"GCAI-26","state":"In Progress"}`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Create GCAI-26 feature branch): `git checkout -b teagenkiel/gcai-26-shortcut-registry-and-shared-picker`

</details>

## User (2026-12-21T03:58:28Z)

Before you implement, can you guide me through a plan of your planned implementation?

Here is the full implementation plan for **Chunk 6: Keyboard-first** ([06-keyboard-first.md](file:///Users/teagenkiel/workspace/gc-linear-lite/docs/chunks/06-keyboard-first.md)).

### Branch & PR strategy
Four sequentially stacked branches/PRs so each ticket has a clean diff and **GCAI-29**'s quick-view keycap hints naturally merge last:
1. `teagenkiel/gcai-26-shortcut-registry-and-shared-picker` (base: `main`) — already checked out, `GCAI-26` moved to In Progress
2. `teagenkiel/gcai-27-arrow-key-movement-and-card-keys` (base: GCAI-26)
3. `teagenkiel/gcai-28-task-field-menus-and-assign-to-me` (base: GCAI-27)
4. `teagenkiel/gcai-29-filter-launcher-shortcut-help-and-keycap` (base: GCAI-28)

---

### 1. GCAI-26 — Shortcut registry & shared picker dialog (`C`, `G`)

**New files**
- `src/lib/types/shortcut.ts` — `ShortcutGroup` (`Navigate`, `Change a Task`, `General`), `ShortcutEntry` metadata (`id`, `keys`, `displayKeys`, `label`, `group`, `order`, `handler`).
- `src/lib/shortcuts/keys.ts` — pure key matching & guard helpers:
  - Ignores events when `metaKey`/`ctrlKey`/`altKey` is held, during IME composition, when focus is inside `<input>`/`<textarea>`/`<select>`/`contenteditable`, or when any overlay (`[role="dialog"]`, `[role="alertdialog"]`, `[role="menu"]`, `[role="listbox"]`) is open in the DOM.
  - Preserves native `Enter`/`Space` on real buttons and links (anything other than Task cards).
  - Handles lowercase single keys (`c`), shifted combos (`Shift+P`), punctuation (`?` regardless of keyboard layout's shift state), and named keys (`Arrow*`, `Enter`, `Escape`).
- `src/providers/ShortcutRegistryProvider.tsx` — mounted in [layout.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/app/w/%5BworkspaceSlug%5D/layout.tsx) around `TaskQuickViewProvider`. Owns a **single** `window` `keydown` listener; stores handlers in a ref map so re-renders don't rebind listeners, and exposes the registered shortcut metadata in state so GCAI-29's `?` help dialog is generated directly from it.
- `src/hooks/useShortcutRegistry.ts` & `src/hooks/useShortcut.ts` — hooks to read registered shortcuts and register/unregister shortcuts from whichever component owns their state.
- `src/components/primitives/Keycap.tsx` — `<kbd>` styled with [DESIGN.md](file:///Users/teagenkiel/workspace/gc-linear-lite/DESIGN.md) `keycap` tokens (`surface-muted`, `text-secondary`, `mono-sm`, `rounded-sm`, `border`), plus an `onPrimary` variant for dark primary buttons; `aria-hidden="true"` by default so keycaps never alter control accessible names.
- `src/components/primitives/PickerDialog.tsx` — shared centred picker built on [Dialog.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/primitives/Dialog.tsx):
  - WAI-ARIA `role="listbox"` + `aria-activedescendant` + `role="option"` (`aria-selected`, `aria-disabled`).
  - Caller controls `initialHighlightedId`; `↑`/`↓` (and `Home`/`End`) move highlight skipping disabled items without selecting until `Enter`.
  - Optional per-option `shortcutKey` (digit or letter) selects immediately on one press (no-op if disabled).
  - Type-to-jump buffer (700ms timeout, prefix match then substring match on label/meta/keywords) moves highlight without selecting until `Enter`, with a quiet indicator when typing.
  - Shows checkmark for current value, inline `disabledReason` for disabled options, and `<Keycap>` for shortcut keys; `Esc` closes without choosing; restores focus cleanly (and supports suppressing auto-focus return for GCAI-29's filter handoff).

**Wired shortcuts**
- `C` in [TeamTasksView.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamTasksView.tsx) — opens New task dialog, respecting the existing `isCreateInFlightRef` / `isCreatePending` guard.
- `G` in [AppSidebar.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/AppSidebar.tsx) — opens `"Go to team"` `PickerDialog` (Your teams first, then Browse teams, current team checked & highlighted on open, `1`–`9` direct jump via `router.push`).

---

### 2. GCAI-27 — Arrow-key movement & card keys

**New file**
- `src/lib/shortcuts/grid-navigation.ts` — pure spatial navigation over rendered card rects (`data-task-id`, `data-grid-section`, skipping optimistic/unsaved cards):
  - Groups cards into visual rows by vertical midpoint tolerance so CSS `auto-fill` Backlog rows and In Flight rows reflect what's actually on screen.
  - `←`/`→`: next/previous card in the same visual row (skipping empty cells). In Flight stops at row edges; Backlog wraps row-to-row.
  - `↑`/`↓`: horizontally closest card (by `centerX`) in the next/previous non-empty visual row, crossing seamlessly between In Flight and Backlog. Collapsed sections aren't rendered, so they're automatically skipped.
  - `getStartingCardId`: hovered card if present, else first card in reading order (top-left In Flight, or first Backlog).
  - `findNearestCardFromAnchor`: when a selected Task leaves the grid (e.g. moved to Done or filtered out), remembers its last visual anchor so the next arrow press continues cleanly from the nearest remaining card.

**Updates**
- [TaskQuickViewProvider.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/providers/TaskQuickViewProvider.tsx) — expose `hoveredTaskId`, add a focus-return hook/callback when closing quick-view (`×` or `Esc`) so focus returns to the card **without** re-selecting it.
- [TaskCard.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TaskCard.tsx), [InFlightGrid.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/InFlightGrid.tsx), [BacklogGrid.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/BacklogGrid.tsx), [TeamTasksView.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamTasksView.tsx):
  - **Roving `tabIndex`:** exactly one card across both grids has `tabIndex={0}` (selected → last active → hovered → first in reading order); all others have `tabIndex={-1}`. Section collapse buttons keep their own `Tab` stops. Make Backlog's `CollapsibleSection` controlled so collapse state is tracked alongside In Flight.
  - **Focus vs pointer separation:** keyboard `Tab` onto a card calls non-toggling `pinTask`; pointer clicks keep existing toggle `selectTask` behaviour; programmatic focus return from `Esc`/`×` suppresses auto-pinning so focus stays on the card with nothing selected.
  - **Card keys:** register `←`/`→`/`↑`/`↓` (`Move selection`), `Enter` (`Edit task` — prevents native button toggle on cards, pins hovered/focused card, opens edit dialog; `getEditReturnFocusElement` updated to return focus to the Task card instead of the quick-view Edit button), and `Esc` (`Close menu, dialog, or quick-view` — ignored while overlays are open so Radix closes them first, otherwise closes quick-view and keeps focus on the card). `Space` stays native button toggle.

---

### 3. GCAI-28 — Task field menus & assign to me (`S`, `P`, `Shift+P`, `A`, `T`, `I`)

**New file**
- `src/components/views/TaskFieldPicker.tsx` — renders the shared `PickerDialog` for the active field (`status`, `priority`, `points`, `assignee`, `type`) with header `"${task.identifier} · Set ${field}"`, current value checked, and exact spec options/keys:
  - **`S` Status:** Open (`1`), In Progress (`2`), In Review (`3`), Verification (`4`), Done (`5`). Highlights next Status on open. If Task is Unassigned:
    - Current user is a Member → moving past Open sends `{ status, assigneeId: currentUserId }` in one patch.
    - Current user is not a Member → statuses past Open are disabled with `"Assign someone to start"`, and current Status (`Open`) is highlighted on open.
    - Moving to `Done` clears selection.
  - **`P` Priority:** Urgent (`1`), High (`2`), Medium (`3`), Low (`4`), None (`0`), with emojis; highlights current.
  - **`Shift+P` Points:** `1`, `2`, `3`, `5`, `8`, Unestimated (`0`); highlights current.
  - **`A` Assignee:** Current user first (if Member), other Members A–Z, Unassigned (disabled with reason for In Flight Tasks); type-to-jump; highlights current (handles former members gracefully).
  - **`T` Task Type:** Feature (`1`), Bug (`2`), Chore (`3`) with `TaskTypeIcon`; highlights current.

**Updates**
- [useUpdateTask.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/mutations/useUpdateTask.ts) — add `source?: "dialog" | "quick-action"` to variables and pass `previousTask` to `onUpdateError`.
- [TaskQuickViewProvider.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/providers/TaskQuickViewProvider.tsx), [AppSidebar.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/AppSidebar.tsx), [TaskQuickView.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TaskQuickView.tsx) — generalize quick-view `advanceError` into a shared `quickViewNotice` (`tone: "error" | "info"`) so field-menu rollbacks display errors in quick-view (never reopening the edit dialog) and non-member `I` displays a hint.
- [TeamTasksView.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamTasksView.tsx) — register `S`, `P`, `Shift+P`, `A`, `T`, and `I` (`Assign to me`). All resolve the current Task (selected else hovered, pinning hovered first; no-op if none). After saving or closing with `Esc`, focus returns to the card (following it via `notifyTaskMoved` if it moved or reordered). Expand Backlog too if a Task moves back to `Open`.

---

### 4. GCAI-29 — Filter launcher (`F`), shortcut help (`?`), & keycap hints

**New file**
- `src/components/views/ShortcutHelpDialog.tsx` — read-only `Dialog` generated live from `useShortcutRegistry()`, grouped into **Navigate**, **Change a Task**, and **General** (excluding `Space`).

**Updates**
- [FilterMultiSelect.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/FilterMultiSelect.tsx), [TeamFilterBar.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamFilterBar.tsx), [SavedViewSelector.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/SavedViewSelector.tsx), [SavedViewControl.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/SavedViewControl.tsx) — add optional controlled `open`/`onOpenChange` props so the filter launcher can open each existing dropdown without duplicating filter logic.
- [TeamTasksView.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamTasksView.tsx):
  - Register `F` (`Filter launcher`) opening `PickerDialog` with Assignee (`A`), Priority (`P`), Points (`Shift+P`), Task Type (`T`), Saved views (`V`), and Clear filters (`C`). Suppresses Dialog return-focus and waits for close completion (`requestAnimationFrame`) before opening the chosen filter bar dropdown so Radix's focus restoration doesn't dismiss it.
  - Add `<Keycap variant="onPrimary">C</Keycap>` to the **New task** button.
- [AppSidebar.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/AppSidebar.tsx) — register `?` (`Shortcut help`) and add a `"Shortcuts"` button with `<Keycap>?</Keycap>` in the sidebar footer opening `ShortcutHelpDialog`.
- [TaskQuickView.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TaskQuickView.tsx) — when `isPinned` is true, display `<Keycap>` hints (`S` Status, `P` Priority, `⇧P` Points, `A` Assignee, `T` Task Type, `Enter` Edit), all `aria-hidden="true"` so accessible names stay unchanged.

---

### Verification (after each ticket)
- `pnpm typecheck`, `pnpm lint`, and `pnpm build` (no automated tests in this chunk since Chunk 4 hasn't landed yet).
- Open a stacked PR per ticket and update each Linear ticket status.

Does this plan look good, or would you like to adjust anything before I start implementing **GCAI-26**?

## User (2026-12-21T04:04:02Z)

Ok looks good! Implement the tickets one by one and open a separate PR for each ticket.

<details><summary>Tool calls</summary>

- `write_file`: `src/lib/types/shortcut.ts`
- `write_file`: `src/lib/shortcuts/keys.ts`
- `write_file`: `src/providers/ShortcutRegistryProvider.tsx`
- `write_file`: `src/hooks/useShortcutRegistry.ts`
- `write_file`: `src/hooks/useShortcut.ts`
- `write_file`: `src/components/primitives/Keycap.tsx`
- `write_file`: `src/components/primitives/PickerDialog.tsx`

</details>

<details><summary>Tool calls</summary>

- `edit_file`: `src/app/w/[workspaceSlug]/layout.tsx`
- `edit_file`: `src/app/w/[workspaceSlug]/layout.tsx`
- `edit_file`: `src/components/views/AppSidebar.tsx`
- `edit_file`: `src/components/views/TeamTasksView.tsx`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Typecheck, lint, and build GCAI-26): `pnpm typecheck && pnpm lint && pnpm build`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Check node location and PATH): `which pnpm; echo $PATH; ls -la /opt/homebrew/bin/node ~/.nvm/versions/node 2>&1 || true`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Inspect nodenv versions and .nvmrc): `ls -la /Users/teagenkiel/.nodenv/versions /Users/teagenkiel/.nodenv/shims && cat .nvmrc`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Typecheck, lint, and build GCAI-26): `pnpm typecheck && pnpm lint && pnpm build`

</details>

<details><summary>Tool calls</summary>

- `edit_file`: `src/lib/shortcuts/keys.ts`
- `run_command` (Typecheck, lint, and build GCAI-26): `pnpm typecheck && pnpm lint && pnpm build`

</details>

Waiting for the `GCAI-26` production build to finish...

<details><summary>Tool calls</summary>

- `linear/list_issue_statuses`: `{"team":"gc-linear-lite"}`
- `run_command` (Check formatting for GCAI-26 files): `pnpm exec prettier --check src/lib/types/shortcut.ts src/lib/shortcuts/keys.ts src/providers/ShortcutRegistryProvider...`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Format and stage GCAI-26 changes): `pnpm exec prettier --write src/lib/types/shortcut.ts src/lib/shortcuts/keys.ts src/providers/ShortcutRegistryProvider...`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Commit and push GCAI-26 branch): `git commit -m "feat: add shortcut registry, shared picker dialog, and C/G shortcuts (GCAI-26)" && git push -u origin ...`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Create pull request for GCAI-26): `gh pr create --base main --head teagenkiel/gcai-26-shortcut-registry-and-shared-picker --title "Add shortcut registry...`
- `linear/save_issue`: `{"id":"GCAI-26","state":"In Review"}`
- `linear/save_issue`: `{"id":"GCAI-27","state":"In Progress"}`
- `update_steps`: 5 steps

</details>

<details><summary>Tool calls</summary>

- `run_command` (Create GCAI-27 feature branch): `git checkout -b teagenkiel/gcai-27-arrow-key-movement-and-card-keys`

</details>

Implemented **GCAI-26** (shortcut registry, `PickerDialog`, `Keycap`, and `C`/`G` shortcuts) and opened [PR #26](https://github.com/teagenkiel/gc-linear-lite/pull/26). Next, I'm creating the stacked branch for **GCAI-27** to build visual-row arrow-key navigation, roving `Tab` order, and card keys (`Enter`/`Esc`/`×`).

<details><summary>Tool calls</summary>

- `write_file`: `src/lib/shortcuts/grid-navigation.ts`
- `edit_file`: `src/providers/TaskQuickViewProvider.tsx`
- `edit_file`: `src/components/views/AppSidebar.tsx`
- `edit_file`: `src/components/views/TaskCard.tsx`
- `edit_file`: `src/components/views/InFlightGrid.tsx`
- `edit_file`: `src/components/views/BacklogGrid.tsx`

</details>

<details><summary>Tool calls</summary>

- `edit_file`: `src/components/views/TeamTasksView.tsx`

</details>

<details><summary>Tool calls</summary>

- `edit_file`: `src/components/views/TeamTasksView.tsx`
- `run_command` (Typecheck, lint, and build GCAI-27): `pnpm typecheck && pnpm lint && pnpm build`

</details>

<details><summary>Tool calls</summary>

- `edit_file`: `src/lib/shortcuts/grid-navigation.ts`
- `edit_file`: `src/components/views/TeamTasksView.tsx`
- `run_command` (Typecheck, lint, and build GCAI-27): `pnpm typecheck && pnpm lint && pnpm build`

</details>

Waiting for the `GCAI-27` production build to finish...

<details><summary>Tool calls</summary>

- `run_command` (Format, commit, and push GCAI-27 branch): `pnpm exec prettier --write src/lib/shortcuts/grid-navigation.ts src/providers/TaskQuickViewProvider.tsx src/component...`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Create GCAI-27 PR and GCAI-28 branch): `gh pr create --base teagenkiel/gcai-26-shortcut-registry-and-shared-picker --head teagenkiel/gcai-27-arrow-key-moveme...`
- `linear/save_issue`: `{"id":"GCAI-27","state":"In Review"}`
- `linear/save_issue`: `{"id":"GCAI-28","state":"In Progress"}`
- `update_steps`: 5 steps

</details>

Implemented **GCAI-27** (visual-row arrow-key navigation, roving `Tab` order, and `Enter`/`Esc`/`×` card focus management) and opening its stacked PR now. Moving on to **GCAI-28** for the 5 Task field menus (`S`, `P`, `Shift+P`, `A`, `T`) and Assign to me (`I`).

<details><summary>Tool calls</summary>

- `edit_file`: `src/providers/TaskQuickViewProvider.tsx`
- `edit_file`: `src/components/views/TaskQuickView.tsx`
- `edit_file`: `src/components/views/AppSidebar.tsx`
- `edit_file`: `src/hooks/mutations/useUpdateTask.ts`
- `write_file`: `src/components/views/TaskFieldPicker.tsx`
- `edit_file`: `src/components/views/TeamTasksView.tsx`

</details>

<details><summary>Tool calls</summary>

- `edit_file`: `src/components/views/TeamTasksView.tsx`
- `run_command` (Typecheck, lint, and build GCAI-28): `pnpm typecheck && pnpm lint && pnpm build`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `src/components/views/TeamTasksView.tsx`

</details>

<details><summary>Tool calls</summary>

- `edit_file`: `src/components/views/TeamTasksView.tsx`
- `run_command` (Typecheck, lint, and build GCAI-28): `pnpm typecheck && pnpm lint && pnpm build`

</details>

Waiting for the `GCAI-28` production build to finish...

<details><summary>Tool calls</summary>

- `run_command` (Format, commit, and push GCAI-28 branch): `pnpm exec prettier --write src/providers/TaskQuickViewProvider.tsx src/components/views/TaskQuickView.tsx src/compone...`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Create GCAI-28 PR and GCAI-29 branch): `gh pr create --base teagenkiel/gcai-27-arrow-key-movement-and-card-keys --head teagenkiel/gcai-28-task-field-menus-an...`
- `linear/save_issue`: `{"id":"GCAI-28","state":"In Review"}`
- `linear/save_issue`: `{"id":"GCAI-29","state":"In Progress"}`
- `update_steps`: 5 steps

</details>

Implemented **GCAI-28** (all 5 Task field menus `S`/`P`/`⇧P`/`A`/`T`, Assign to me `I`, optimistic save/rollback error feedback in quick-view, and Assignee rule enforcement) and opening its stacked PR now. Moving on to **GCAI-29** for the Filter launcher (`F`), Shortcut help (`?` + sidebar footer button), and keycap hints.

<details><summary>Tool calls</summary>

- `write_file`: `src/components/views/ShortcutHelpDialog.tsx`
- `edit_file`: `src/components/views/FilterMultiSelect.tsx`
- `edit_file`: `src/components/views/TeamFilterBar.tsx`
- `edit_file`: `src/components/views/SavedViewSelector.tsx`
- `edit_file`: `src/components/views/SavedViewControl.tsx`
- `edit_file`: `src/components/views/TaskQuickView.tsx`
- `edit_file`: `src/components/views/AppSidebar.tsx`
- `edit_file`: `src/components/views/TeamTasksView.tsx`

</details>

<details><summary>Tool calls</summary>

- `update_steps`: 5 steps
- `run_command` (Typecheck, lint, and build GCAI-29): `pnpm typecheck && pnpm lint && pnpm build`

</details>

Waiting for the `GCAI-29` production build to finish...

<details><summary>Tool calls</summary>

- `run_command` (Format, commit, and push GCAI-29 branch): `pnpm exec prettier --write src/components/views/ShortcutHelpDialog.tsx src/components/views/FilterMultiSelect.tsx src...`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Create pull request for GCAI-29): `gh pr create --base teagenkiel/gcai-28-task-field-menus-and-assign-to-me --head teagenkiel/gcai-29-filter-launcher-sh...`
- `linear/save_issue`: `{"id":"GCAI-29","state":"In Review"}`
- `update_steps`: 5 steps

</details>

All four tickets for **Chunk 6: Keyboard-first** have been implemented, verified, pushed as stacked PRs, and moved to **In Review** in Linear.

### Pull Requests (merge order)

| Order | Linear | PR | Base → Head | Highlights |
|---|---|---|---|---|
| 1 | [GCAI-26](https://linear.app/evenkeeled/issue/GCAI-26/shortcut-registry-and-shared-picker-dialog) | [PR #26](https://github.com/teagenkiel/gc-linear-lite/pull/26) | `main` → `teagenkiel/gcai-26-shortcut-registry-and-shared-picker` | Custom single-listener shortcut registry ([ShortcutRegistryProvider.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/providers/ShortcutRegistryProvider.tsx), [keys.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/lib/shortcuts/keys.ts), [useShortcut.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useShortcut.ts)), [Keycap.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/primitives/Keycap.tsx), [PickerDialog.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/primitives/PickerDialog.tsx), plus `C` (New task) and `G` (Go to team). |
| 2 | [GCAI-27](https://linear.app/evenkeeled/issue/GCAI-27/arrow-key-movement-and-card-keys) | [PR #27](https://github.com/teagenkiel/gc-linear-lite/pull/27) | `GCAI-26` → `teagenkiel/gcai-27-arrow-key-movement-and-card-keys` | Pure visual-row navigation ([grid-navigation.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/lib/shortcuts/grid-navigation.ts)), single-stop roving `tabIndex` across both grids, nearest-card continuation when a Task leaves the grid, `Enter` edit with focus return to the card, and `Esc`/`×` closing quick-view while keeping focus on the card deselected. |
| 3 | [GCAI-28](https://linear.app/evenkeeled/issue/GCAI-28/task-field-menus-and-assign-to-me) | [PR #28](https://github.com/teagenkiel/gc-linear-lite/pull/28) | `GCAI-27` → `teagenkiel/gcai-28-task-field-menus-and-assign-to-me` | [TaskFieldPicker.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TaskFieldPicker.tsx) for `S` (Status), `P` (Priority), `Shift+P` (Points), `A` (Assignee), `T` (Task Type), and `I` (Assign to me), optimistic saves via [useUpdateTask.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/mutations/useUpdateTask.ts), quick-view rollback error & non-member hint notices, and Assignee rule enforcement. |
| 4 | [GCAI-29](https://linear.app/evenkeeled/issue/GCAI-29/filter-launcher-shortcut-help-and-keycap-hints) | [PR #29](https://github.com/teagenkiel/gc-linear-lite/pull/29) | `GCAI-28` → `teagenkiel/gcai-29-filter-launcher-shortcut-help-and-keycap` | Filter launcher (`F`) delegating to controlled filter bar & saved view dropdowns after Dialog close, [ShortcutHelpDialog.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/ShortcutHelpDialog.tsx) (`?` and sidebar footer button), and decorative `Keycap` hints on New task (`C`) and the selected Task's quick-view (`S`, `P`, `⇧P`, `A`, `T`, `Enter`). |

### Verification
Ran on each ticket branch before pushing:
- `pnpm typecheck` (`tsc --noEmit`) — passed
- `pnpm lint` (`oxlint && eslint .`) — passed (0 warnings, 0 errors)
- `pnpm build` (`next build`) — passed
- Automated tests were skipped per [06-keyboard-first.md](file:///Users/teagenkiel/workspace/gc-linear-lite/docs/chunks/06-keyboard-first.md) (Chunk 4 not yet landed). Your working tree is clean on `teagenkiel/gcai-29-filter-launcher-shortcut-help-and-keycap`.

## User (2026-12-21T04:25:10Z)

Looking at PR#27, we definitely need to break up TeamTasksView. I like the idea that the comment lists, we should create a useGridNavigation hook to abstract some of the keyboard first logic out. Consider other abstractions in this file. Also, address the other comments on this PR.

<details><summary>Tool calls</summary>

- `run_command` (Fetch review comments on PR 27): `gh api repos/teagenkiel/gc-linear-lite/pulls/27/comments && gh api repos/teagenkiel/gc-linear-lite/pulls/27/reviews &...`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `/Users/teagenkiel/.gemini/antigravity-cli/brain/8d2ddb19-3104-4ab1-9892-2ebdcfee7aa6/.system_generated/steps/204/output.txt`
- `run_command` (Check review comments on PRs 26, 28, 29): `for pr in 26 28 29; do echo "=== PR #$pr ==="; gh api repos/teagenkiel/gc-linear-lite/pulls/$pr/comments --jq '.[] | ...`

</details>

<details><summary>Tool calls</summary>

- `update_steps`: 5 steps
- `run_command` (Checkout GCAI-26 branch): `git checkout teagenkiel/gcai-26-shortcut-registry-and-shared-picker`

</details>

I checked the review comments across PR #27 and the rest of the stack (#26, #28, #29) so the fixes and refactors stay cleanly aligned across all four stacked PRs. I'll update them in stack order:

1. **PR #26:** Ignore `event.repeat` in the shortcut registry (except opt-in repeating shortcuts like arrows) and add a shared focus-restoration helper for `PickerDialog` (that preserves unselected cards when focus returns).
2. **PR #27:** Break up `TeamTasksView` by extracting `useGridNavigation` and `useTaskDialogs`, fix grid-relative scroll-invariant anchors, fix the `Esc` → `Tab` → `Shift+Tab` focus flag, and prefer `activeTaskId ?? focusedCardId` on `Enter`.
3. **PR #28:** Extract `useTaskFieldShortcuts`, fix concurrent patch merging in `useUpdateTask`, avoid hijacking quick-view while a menu is open on another task, and reword the non-member hint.
4. **PR #29:** Extract `useFilterLauncher` with unified `openFilterMenu` state and return-to-grid focus, plus fix `ShortcutHelpDialog` focus restoration and space-free `useId()` region IDs.

Starting with PR #26 now.

## User (2026-12-21T04:26:43Z)

Wait, only address PR#27 right now

<details><summary>Tool calls</summary>

- `update_steps`: 4 steps
- `run_command` (Checkout GCAI-27 branch): `git checkout teagenkiel/gcai-27-arrow-key-movement-and-card-keys`

</details>

Got it — focusing strictly on **PR #27**. Switching to `teagenkiel/gcai-27-arrow-key-movement-and-card-keys` now to break up `TeamTasksView` and address all four fixes from the review.

<details><summary>Tool calls</summary>

- `read_file`: `src/components/views/TeamTasksView.tsx`
- `read_file`: `src/components/views/TeamTasksView.tsx`

</details>

<details><summary>Tool calls</summary>

- `update_steps`: 4 steps
- `edit_file`: `src/lib/types/shortcut.ts`
- `edit_file`: `src/providers/ShortcutRegistryProvider.tsx`
- `edit_file`: `src/hooks/useShortcut.ts`
- `edit_file`: `src/lib/shortcuts/grid-navigation.ts`
- `edit_file`: `src/components/views/InFlightGrid.tsx`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `src/providers/ShortcutRegistryProvider.tsx`
- `read_file`: `src/hooks/useShortcut.ts`
- `write_file`: `src/hooks/useGridNavigation.ts`
- `write_file`: `src/hooks/useTaskDialogs.ts`
- `write_file`: `src/components/views/TeamHomeStates.tsx`

</details>

<details><summary>Tool calls</summary>

- `edit_file`: `src/providers/ShortcutRegistryProvider.tsx`
- `edit_file`: `src/hooks/useShortcut.ts`
- `write_file`: `src/components/views/TeamTasksView.tsx`

</details>

<details><summary>Tool calls</summary>

- `update_steps`: 4 steps
- `run_command` (Typecheck, lint, and build PR 27 updates): `pnpm typecheck && pnpm lint && pnpm build`

</details>

Waiting for the PR #27 production build to finish...

<details><summary>Tool calls</summary>

- `run_command` (Format, commit, and push PR 27 fixes): `pnpm exec prettier --write src/lib/types/shortcut.ts src/providers/ShortcutRegistryProvider.tsx src/hooks/useShortcut...`

</details>

<details><summary>Tool calls</summary>

- `update_steps`: 4 steps

</details>

Updated **[PR #27](https://github.com/teagenkiel/gc-linear-lite/pull/27)** (`teagenkiel/gcai-27-arrow-key-movement-and-card-keys`, commit `7e3dc46`) to break up `TeamTasksView` and address all four review findings:

### `TeamTasksView` breakdown (1,045 → 282 lines)
- **[useGridNavigation.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useGridNavigation.ts)**: owns section expansion state, roving `tabStopTaskId`, pointer vs. keyboard focus handling, grid-relative anchor snapshots & departed-card fallback, `focusTaskCard`/`handleTaskMoved`/`handleQuickViewClosed`, and the arrow, `Enter`, and `Esc` shortcuts.
- **[useTaskDialogs.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useTaskDialogs.ts)**: owns create/edit dialog state, optimistic create/update mutations, `?task=` query param sync, failed-edit draft recovery, edit focus restoration, and the `C` shortcut.
- **[TeamHomeStates.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamHomeStates.tsx)**: extracts `TeamHomeErrorBanner`, `TeamHomeSkeleton`, and `FailedEditBanners`.
- **[TeamTasksView.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamTasksView.tsx)**: now composes data fetching, filtering, and those hooks/views cleanly.

### PR #27 review fixes
1. **Held `Enter` / key repeat:** Added `allowRepeat?: boolean` (default `false`) to [shortcut.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/lib/types/shortcut.ts), [ShortcutRegistryProvider.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/providers/ShortcutRegistryProvider.tsx), and [useShortcut.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useShortcut.ts) so repeated `keydown` events are ignored (and `preventDefault()`'d) for every shortcut except `grid-navigate` arrows (`allowRepeat: true`).
2. **`Esc` → `Tab` → `Shift+Tab` selection:** In `focusTaskCard` ([useGridNavigation.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useGridNavigation.ts)), only set `suppressNextFocusSelectRef` and call `card.focus()` when `document.activeElement !== card`, and always reset the flag in `try/finally`.
3. **Scroll-invariant anchors:** Added `data-grid-root="true"` in [TeamTasksView.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamTasksView.tsx) and `data-grid-scroll-container="in-flight"` in [InFlightGrid.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/InFlightGrid.tsx), and updated [grid-navigation.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/lib/shortcuts/grid-navigation.ts) to measure coordinates relative to the grid root plus In Flight horizontal `scrollLeft` (`contentX`) for departed-card nearest lookup.
4. **`Enter` target priority:** Changed `task-edit` in [useGridNavigation.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useGridNavigation.ts) to `activeTaskId ?? focusedCardId`, so `Enter` acts on the Task shown in the quick-view (selected or hovered) and falls back to a focused card when nothing is shown.

### Verification
- `pnpm typecheck`, `pnpm lint` (`oxlint && eslint .`), and `pnpm build` all passed with 0 warnings and 0 errors.

*(Note: PR #26, #28, and #29 were left untouched as requested — let me know when you'd like to address any of those or rebase #28/#29 onto #27.)*

## User (2026-12-21T04:35:03Z)

/code-simplification over PR#27

<details><summary>Tool calls</summary>

- `run_command` (Inspect PR 27 diff stat): `git diff --stat teagenkiel/gcai-26-shortcut-registry-and-shared-picker..HEAD`
- `read_file`: `src/lib/shortcuts/grid-navigation.ts`
- `read_file`: `src/hooks/useGridNavigation.ts`
- `read_file`: `src/hooks/useTaskDialogs.ts`
- `read_file`: `src/components/views/TeamTasksView.tsx`

</details>

<details><summary>Tool calls</summary>

- `write_file`: `src/lib/shortcuts/grid-navigation.ts`

</details>

<details><summary>Tool calls</summary>

- `write_file`: `src/hooks/useGridNavigation.ts`
- `edit_file`: `src/hooks/useTaskDialogs.ts`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Verify PR 27 code simplification): `pnpm typecheck && pnpm lint && pnpm build`

</details>

Waiting for the verification build to finish...

<details><summary>Tool calls</summary>

- `run_command` (Format, commit, and push PR 27 simplification): `pnpm exec prettier --write src/lib/shortcuts/grid-navigation.ts src/hooks/useGridNavigation.ts src/hooks/useTaskDialo...`

</details>

Completed a code simplification pass over **[PR #27](https://github.com/teagenkiel/gc-linear-lite/pull/27)** (commit `3ac1a77`), preserving exact behavior across all files:

### Simplifications made
- **[grid-navigation.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/lib/shortcuts/grid-navigation.ts)**
  - Broke the deeply nested `findNearestCard` (previously ~135 lines, 7 levels of nesting) into flat, single-purpose helpers: `findNearestHorizontal`, `findNearestVertical`, `isRowInVerticalDirection`, and `findClosestByDistance`.
  - Extracted shared helpers `getRowTolerance`, `getCardX`, `findCardLocation`, and `getAdjacentBacklogEdgeCard` to remove duplicated coordinate/wrap logic between `findNextCardInDirection` and `findNearestCard`.
  - Replaced manual reverse `for` loops with `findLast` and hoisted the In Flight scroll container lookup outside the per-card loop in `collectRenderedTaskCards` (avoiding repeated DOM queries and layout reads).
- **[useGridNavigation.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useGridNavigation.ts)**
  - Replaced the 17-line property-checking `getFocusedTaskCardId` with `document.activeElement?.getAttribute("data-task-id") ?? null`.
  - Extracted `snapshotCardAnchor` to deduplicate 3 identical anchor-capture blocks (`focusTaskCard`, anchor-tracking `useEffect`, and `handleCardFocus`).
  - Replaced nested ternary chains (`tabStopTaskId`, `departedTaskId`, `currentCardId`) with `firstVisibleTaskId` and explicit `if`/`else if`, and extracted `resolveArrowTarget` out of the `grid-navigate` shortcut registration.
- **[useTaskDialogs.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useTaskDialogs.ts)**
  - Deduplicated 3 identical `failedEditsByIdentifier` key-removal blocks into a shared `clearFailedEdit` callback.

### Intentionally left untouched
- Synchronous `isAnyDialogOpenRef.current` updates in [useTaskDialogs.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useTaskDialogs.ts) (intentional guard against mutation `onError` firing before the next render's `useEffect`).
- [TeamTasksView.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamTasksView.tsx), [TeamHomeStates.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamHomeStates.tsx), and the small diffs in [ShortcutRegistryProvider.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/providers/ShortcutRegistryProvider.tsx) / [TaskQuickViewProvider.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/providers/TaskQuickViewProvider.tsx) — already concise and readable.

### Verification
- `pnpm typecheck`, `pnpm lint` (`oxlint && eslint .`), and `pnpm build` — all passed with 0 warnings and 0 errors.

## User (2026-12-21T04:40:39Z)

/code-simplification over PR #26. The PickerDialog looks unnecessarily long.

<details><summary>Tool calls</summary>

- `run_command` (Checkout PR 26 and inspect diff stat): `git checkout teagenkiel/gcai-26-shortcut-registry-and-shared-picker && git diff --stat main..HEAD`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `src/components/primitives/PickerDialog.tsx`
- `read_file`: `src/lib/shortcuts/keys.ts`
- `read_file`: `src/components/primitives/Keycap.tsx`

</details>

<details><summary>Tool calls</summary>

- `write_file`: `src/lib/shortcuts/picker.ts`
- `write_file`: `src/components/primitives/PickerDialog.tsx`
- `edit_file`: `src/lib/shortcuts/keys.ts`

</details>

<details><summary>Tool calls</summary>

- `write_file`: `src/hooks/usePickerNavigation.ts`
- `write_file`: `src/components/primitives/PickerDialog.tsx`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Verify PR 26 code simplification): `pnpm typecheck && pnpm lint && pnpm build`

</details>

<details><summary>Tool calls</summary>

- `edit_file`: `src/lib/shortcuts/picker.ts`
- `run_command` (Verify PR 26 code simplification): `pnpm typecheck && pnpm lint && pnpm build`

</details>

Waiting for the PR #26 verification build to finish...

## User (2026-12-21T04:52:34Z)

There seems to be a problem with the typecheck

<details><summary>Tool calls</summary>

- `manage_task`: `status` (`8d2ddb19-3104-4ab1-9892-2ebdcfee7aa6/task-283`)
- `read_file`: `/Users/teagenkiel/.gemini/antigravity-cli/brain/8d2ddb19-3104-4ab1-9892-2ebdcfee7aa6/.system_generated/tasks/task-283.log`

</details>

<details><summary>Tool calls</summary>

- `manage_task`: `kill` (`8d2ddb19-3104-4ab1-9892-2ebdcfee7aa6/task-283`)
- `run_command` (Clean build and verify PR 26): `rm -rf .next && pnpm typecheck && pnpm lint && pnpm build`

</details>

`next build` (Turbopack) hung on a stale `.next` cache after switching branches (`tsc --noEmit` and `oxlint && eslint .` both passed with 0 errors). I'm killing the stuck build, clearing `.next`, and re-running the verification cleanly.

Waiting for the clean `next build` to finish...

<details><summary>Tool calls</summary>

- `run_command` (Format, commit, and push PR 26 simplification): `pnpm exec prettier --write src/lib/shortcuts/picker.ts src/lib/shortcuts/keys.ts src/hooks/usePickerNavigation.ts src...`

</details>

Completed the code simplification pass over **[PR #26](https://github.com/teagenkiel/gc-linear-lite/pull/26)** (commit `60612d0`), preserving exact behavior:

### Simplifications made
- **Split [PickerDialog.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/primitives/PickerDialog.tsx) (547 → 269 lines):**
  - Extracted pure option-matching & index-stepping helpers into **[picker.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/lib/shortcuts/picker.ts)** (112 lines): replaced the duplicated prefix/substring loops with `findCircularMatchIndex`, replaced the manual reverse loop with `findLastIndex`, and simplified `getSearchableTerms` with `flatMap`.
  - Extracted listbox keyboard navigation, shortcut dispatch, and typeahead state/timer logic into **[usePickerNavigation.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/usePickerNavigation.ts)** (217 lines): unified arrow/Home/End handling via `switch` + `moveHighlight`, centralized typeahead state/timer updates in `setTypeahead`/`cancelTypeaheadTimer`, and extracted `handleTypeaheadChar`.
  - Extracted `PickerOptionRow` and `getOptionRowClassName` inside [PickerDialog.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/primitives/PickerDialog.tsx) to remove nested ternaries and keep the component declarative and easy to scan.
- **[keys.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/lib/shortcuts/keys.ts) (168 → 154 lines):**
  - Extracted `matchesKeyName` to remove duplicated single-character vs. named-key checks in `matchesShortcutKey`, and simplified `isNativeInteractiveControl`'s return statement.

### Intentionally left untouched
- [ShortcutRegistryProvider.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/providers/ShortcutRegistryProvider.tsx), [useShortcut.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useShortcut.ts), [useShortcutRegistry.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useShortcutRegistry.ts), [Keycap.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/primitives/Keycap.tsx), and the `AppSidebar`/`TeamTasksView` wiring — already small and readable.
- Behavior changes from PR #26's review comments (e.g. remembering `document.activeElement` on picker open / `event.repeat` handling) were intentionally not mixed into this behavior-preserving simplification commit.

### Verification
- `pnpm typecheck`, `pnpm lint` (`oxlint && eslint .`), and clean `pnpm build` — all passed with 0 warnings and 0 errors.

## User (2026-12-21T04:55:00Z)

It seems like you made the picker unnecessarily complicated. What does "getSearchable terms" do? The dialog should only worry about going up and down on a list and hitting "enter" when the right choice is selected.

`getSearchableTerms` is part of the **type-to-jump** feature from `GCAI-26`'s acceptance criteria (*"Typing a name can jump to a matching option"*, used mainly by `GCAI-28`'s Assignee picker which has no number keys, and `G` Go to team). It collects each option's `label`, `meta` (like `ENG`), and an unused `keywords` field so typing `"al"` highlights `"Alice"`.

That said, you're right — I overbuilt it:
- **`keywords`** is never passed anywhere.
- **`Home`/`End`**, **`Backspace` editing**, **two-pass prefix/substring matching**, **single-char fallback**, and the **"Jumping to …" banner** are all extra complexity beyond what the spec asks for.
- Splitting it across 3 files ([PickerDialog.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/primitives/PickerDialog.tsx), [usePickerNavigation.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/usePickerNavigation.ts), [picker.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/lib/shortcuts/picker.ts)) made a simple picker feel heavy (~600 lines total).

I can collapse the whole thing back into a single, straightforward `PickerDialog.tsx` (~150–180 lines) that just handles `↑`/`↓`, `Enter`, `Esc`, and per-option shortcut keys — plus either:
1. A tiny ~10-line prefix jump on `option.label` (keeps the `GCAI-26` / `GCAI-28` "type a name" AC intact without all the extra machinery), **or**
2. Drop type-to-jump from `PickerDialog` entirely if you'd rather keep it strictly `↑`/`↓` + `Enter` + shortcut keys.

Which option would you prefer?

## User (2026-12-21T04:56:34Z)

There is zero need to type a name. Drop it entirely and simplify

<details><summary>Tool calls</summary>

- `run_command` (Remove extra picker hook and helper files): `rm -f src/hooks/usePickerNavigation.ts src/lib/shortcuts/picker.ts`
- `write_file`: `src/components/primitives/PickerDialog.tsx`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Verify simplified PickerDialog on PR 26): `pnpm typecheck && pnpm lint && pnpm build`

</details>

Waiting for the build to finish...

<details><summary>Tool calls</summary>

- `run_command` (Commit and push simplified PickerDialog on PR 26): `pnpm exec prettier --write src/components/primitives/PickerDialog.tsx && git add -A && git commit -m "refactor: drop ...`

</details>

Dropped type-to-jump and collapsed the picker back into a single file on **[PR #26](https://github.com/teagenkiel/gc-linear-lite/pull/26)** (commit `aefcfd3`):

- Removed `src/hooks/usePickerNavigation.ts` and `src/lib/shortcuts/picker.ts` (along with typeahead buffers/timers, `keywords`, `Home`/`End`, `Backspace`, and the "Jumping to …" banner).
- Simplified [PickerDialog.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/primitives/PickerDialog.tsx) (down from 547 lines / 3 files to 327 lines in 1 file) so `handleKeyDown` only handles `ArrowDown`/`ArrowUp`, `Enter`, and per-option `shortcutKey` (plus `Esc` via Radix `Dialog`).
- Verified with `pnpm typecheck`, `pnpm lint`, and `pnpm build` — all passed with 0 warnings and 0 errors.

## User (2026-12-21T05:05:53Z)

How is the picker dialog handled across the entire PR stack? I'm thinking there should be one global picker dialog that gets dispatched by a shortcut event watcher.

Better yet, there can be just one generic global dialog that gets dispatched by any caller. We can attach a dispatch key to its content .jsx. Do an analysis on this refactor, how much code does it save?

<details><summary>Tool calls</summary>

- `run_command` (Inspect all dialogs and pickers across the PR stack): `git grep -n "Dialog\|PickerDialog\|TaskFieldPicker\|ShortcutHelpDialog" teagenkiel/gcai-29-filter-launcher-shortcut-h...`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `src/components/forms/SaveViewDialog.tsx`

</details>

Here's a breakdown of how dialogs and pickers work across the current stack (through PR #29) and what a single global dialog refactor buys you—in lines of code and in architecture.

---

### Current state (at PR #29)

There are **7 separate `<Dialog>` instances** mounted simultaneously on Team Home:

| # | Dialog | Mounted in | Wrapper / lines |
|---|---|---|---|
| 1 | Go to team (`G`) | [AppSidebar.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/AppSidebar.tsx) | `PickerDialog` |
| 2 | Shortcut help (`?`) | [AppSidebar.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/AppSidebar.tsx) | `ShortcutHelpDialog.tsx` (103 lines) |
| 3 | Filter launcher (`F`) | [TeamTasksView.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamTasksView.tsx) | `PickerDialog` |
| 4 | Task field menus (`S`/`P`/`⇧P`/`A`/`T`) | [TeamTasksView.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamTasksView.tsx) | `TaskFieldPicker.tsx` (363 lines) → `PickerDialog` |
| 5 | Save view | [SavedViewControl.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/SavedViewControl.tsx) | [SaveViewDialog.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/forms/SaveViewDialog.tsx) (166 lines) |
| 6 | Create task (`C`) | [TeamTasksView.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamTasksView.tsx) | [TaskDialog.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/forms/TaskDialog.tsx) (202 lines) |
| 7 | Edit task (`Enter` / `?task=`) | [TeamTasksView.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamTasksView.tsx) | [TaskDialog.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/forms/TaskDialog.tsx) |

*(Note: [TaskDialog.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/forms/TaskDialog.tsx#L48) even already has `// TODO: Extract a generic global dialog component once there are more than two dialog instances.`)*

Every one of those 7 mounts duplicates:
- Local `open` / `sessionKey` state in the caller
- `<Dialog>` / `<DialogContent>` / `<DialogHeader>` / `<DialogTitle>` / `<DialogDescription>` boilerplate
- `onCloseAutoFocus` focus-return plumbing (which is why both PR #26 and PR #29 had the same focus-loss bug on `Esc`)
- Manual cross-dialog coordination (`isAnyDialogOpenRef` + `onDialogOpenChange` prop-drilling between `TeamTasksView`, `useTaskDialogs`, and `SavedViewControl`)

---

### Proposed refactor: One generic `DialogProvider` + `openDialog({ key, title, content, ... })`

Instead of 7 mounted `<Dialog>`s, mount **one** `<Dialog>` inside a `DialogProvider` at the workspace layout ([layout.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/app/w/%5BworkspaceSlug%5D/layout.tsx)):

```tsx
openDialog({
  key: "go-to-team",           // React key on content → auto-resets state, replaces sessionKey
  title: "Go to team",
  size: "md",                  // "md" | "lg" | "xl"
  content: <PickerList options={...} onSelect={...} />,
});
```

Callers still register their own shortcuts via `useShortcut` (because each caller owns the data—teams in `AppSidebar`, tasks/filters in `TeamTasksView`) and dispatch into the single global dialog host.

---

### Estimated code savings

| Area | Change | Line delta |
|---|---|---|
| **New:** `DialogProvider.tsx` + `useDialog.ts` | Single `<Dialog>` host, auto-captures `document.activeElement` on open and restores on close, exposes `openDialog`, `closeDialog`, `activeDialogKey`, `isDialogOpenRef` | **+115 lines** |
| `PickerDialog.tsx` → `PickerList.tsx` | Drops `<Dialog>` shell, focus-return props, `open`/`onOpenChange` | **-65 lines** |
| `AppSidebar.tsx` + `ShortcutHelpDialog.tsx` | Drops `isGoToTeamOpen`, `isShortcutHelpOpen`, both dialog mounts, and `ShortcutHelpDialog`'s `<Dialog>` shell | **-75 lines** |
| `TeamTasksView.tsx` + `TaskFieldPicker.tsx` | Drops `activeFieldMenu`, `isFilterLauncherOpen`, `lastFieldMenuTaskIdRef`, `isSaveViewDialogOpen`, `isAnyDialogOpenRef` sync, and 2 JSX mounts; `TaskFieldPicker` becomes a pure option builder + `PickerList` | **-130 lines** |
| `SaveViewDialog.tsx` + `SavedViewControl.tsx` | Drops `SaveViewDialog` wrapper (60 lines), `isAnyDialogOpenRef` prop drilling, `onDialogOpenChange`, `saveViewDialog.open`/`sessionKey` | **-85 lines** |
| **Subtotal (5 of 7 dialogs — keeping `TaskDialog`)** | | **~240 net lines saved** *(~355 removed, +115 added)* |
| **Optional:** also fold `TaskDialog.tsx` (Create + Edit) | Drops `TaskDialog`'s `<Dialog>` shell + 2 mounts in `TeamTasksView` | **~75 additional net lines saved** *(~315 total net)* |

---

### What it fixes beyond line count

1. **Single focus-restoration implementation:** Capturing `document.activeElement` on `openDialog` and restoring it in `onCloseAutoFocus` fixes PR #26's and PR #29's focus-loss bugs in one place for every dialog in the app.
2. **Eliminates `isAnyDialogOpenRef` prop-drilling:** `DialogProvider` is the single source of truth for whether a dialog is open and *which* `key` is open (also makes PR #28's "don't hijack quick-view while a menu is open" trivial).
3. **Guarantees mutual exclusion:** Only one dialog can ever be open at a time, and passing `key` on the dispatched content automatically resets inner component state (no manual `sessionKey` counters).
4. **Keeps `PickerList` dead simple:** It becomes a pure ~220-line listbox component with zero dialog/focus concerns.

---

### Tradeoffs & caveats to watch out for

1. **Keep shortcut dispatch in the data-owning components, not in a central event watcher.**
   A global shortcut watcher doesn't have `teams`, `tasks`, `members`, `filters`, or `selectedTask`. Keeping `useShortcut` where the data lives and calling `openDialog(...)` keeps `DialogProvider` 100% domain-agnostic.
2. **Stale closure trap if content needs live updates while open.**
   When you pass `content: <Foo data={x} />` into `openDialog`, that JSX snapshot captures `x` at dispatch time.
   - **No issue for pickers, `ShortcutHelp`, or `SaveViewForm`:** pickers close on selection, `SaveViewForm` only needs initial values, and `ShortcutHelp` reads `useShortcutRegistry()` internally.
   - **Worth keeping in mind for `TaskDialog` (Create / Edit):** Edit task is URL-driven (`?task=ENG-101`, which may arrive before `tasks` finishes loading) and intercepts close with a nested `AlertDialog` when dirty. Folding `TaskDialog` works if `DialogProvider` supports an `onBeforeClose` guard and `useTaskDialogs` syncs `?task=` via `useEffect`, **or** you can leave `TaskDialog` standalone and still capture ~75% of the savings cleanly.
3. **Stack impact:** Because `PickerDialog` lives in PR #26 and is consumed by PRs #28 and #29, introducing `DialogProvider` in PR #26 means rebasing/updating #27, #28, and #29 onto it (which is straightforward once #26 is settled).

### Recommendation

This is a **net win**—it removes ~240–315 net lines, deletes 5–7 duplicate `<Dialog>` mounts, kills `isAnyDialogOpenRef` prop-drilling, and solves the PR #26 & PR #29 focus-restoration bugs in one shot.

If you want to do it, I'd recommend:
- Put `DialogProvider` + `useDialog` + `PickerList` in **PR #26** (migrating `G` and optionally `SaveViewDialog`), keeping `TaskDialog` either folded in with a `canClose` hook or separate (your call).
- Let me know if you want to include `TaskDialog` or keep it separate, and whether you want me to implement it starting on PR #26!

## User (2026-12-21T05:10:50Z)

Let's move forward with this pattern. I want you to refactor this in the existing code, create a new PR, and then update the existing PRs with this new pattern. Mark this in coding-standards.

<details><summary>Tool calls</summary>

- `run_command` (Check all Dialog usages on main): `git grep -n "Dialog" main -- src/`

</details>

<details><summary>Tool calls</summary>

- `update_steps`: 5 steps
- `run_command` (Create global dialog refactor branch from main): `git checkout -b refactor/global-dialog-provider main`

</details>

I'll start by creating a new `refactor/global-dialog-provider` branch off `main` to introduce the single global `DialogProvider` + `useDialog` host, migrate `SaveViewDialog` and `TaskDialog` onto it, and document the pattern in [code-standards.md](file:///Users/teagenkiel/workspace/gc-linear-lite/docs/code-standards.md). After opening that PR, I'll rebase and update PRs #26 through #29 onto the new pattern.

<details><summary>Tool calls</summary>

- `write_file`: `src/providers/DialogProvider.tsx`
- `write_file`: `src/hooks/useDialog.ts`
- `write_file`: `src/components/forms/SaveViewForm.tsx`
- `write_file`: `src/components/forms/TaskDialogContent.tsx`
- `run_command` (Remove replaced SaveViewDialog and TaskDialog wrappers): `rm -f src/components/forms/SaveViewDialog.tsx src/components/forms/TaskDialog.tsx`

</details>

<details><summary>Tool calls</summary>

- `edit_file`: `src/app/w/[workspaceSlug]/layout.tsx`
- `write_file`: `src/components/views/SavedViewControl.tsx`
- `write_file`: `src/components/views/TeamTasksView.tsx`
- `edit_file`: `docs/code-standards.md`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Verify global DialogProvider refactor PR): `rm -rf .next && pnpm typecheck && pnpm lint && pnpm build`

</details>

<details><summary>Tool calls</summary>

- `edit_file`: `src/providers/DialogProvider.tsx`
- `run_command` (Verify global DialogProvider refactor PR): `pnpm typecheck && pnpm lint && pnpm build`

</details>

Waiting for the `refactor/global-dialog-provider` build to finish...

<details><summary>Tool calls</summary>

- `run_command` (Commit, push, and open PR for global DialogProvider): `pnpm exec prettier --write src/providers/DialogProvider.tsx src/hooks/useDialog.ts src/components/forms/SaveViewForm....`

</details>

<details><summary>Tool calls</summary>

- `update_steps`: 5 steps
- `run_command` (Rebase PR 26 onto global DialogProvider branch): `git checkout -B teagenkiel/gcai-26-shortcut-registry-and-shared-picker refactor/global-dialog-provider && git checkou...`

</details>

Opened **[PR #30](https://github.com/teagenkiel/gc-linear-lite/pull/30)** (`refactor/global-dialog-provider` → `main`) with `DialogProvider`, `useDialog`, migrated `SaveViewForm` & `TaskDialogContent`, and the updated [code-standards.md](file:///Users/teagenkiel/workspace/gc-linear-lite/docs/code-standards.md).

Next, I'll rebase **PR #26** onto `refactor/global-dialog-provider`, replace `PickerDialog` with `PickerList` dispatched through `useDialog()`, and include the `event.repeat` guard in `ShortcutRegistryProvider`.

<details><summary>Tool calls</summary>

- `write_file`: `src/components/primitives/PickerList.tsx`
- `edit_file`: `src/app/w/[workspaceSlug]/layout.tsx`
- `edit_file`: `src/components/views/AppSidebar.tsx`
- `edit_file`: `src/components/views/TeamTasksView.tsx`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Verify updated PR 26 on DialogProvider): `rm -rf .next && pnpm typecheck && pnpm lint && pnpm build`

</details>

Waiting for the PR #26 verification build to finish...

<details><summary>Tool calls</summary>

- `run_command` (Commit and push updated PR 26): `pnpm exec prettier --write src/lib/types/shortcut.ts src/lib/shortcuts/keys.ts src/providers/ShortcutRegistryProvider...`

</details>

<details><summary>Tool calls</summary>

- `update_steps`: 5 steps
- `run_command` (Reset GCAI-27 onto PR 26 and restore navigation modules): `git checkout -B teagenkiel/gcai-27-arrow-key-movement-and-card-keys teagenkiel/gcai-26-shortcut-registry-and-shared-p...`

</details>

Updated **[PR #26](https://github.com/teagenkiel/gc-linear-lite/pull/26)** onto `refactor/global-dialog-provider` (replaced `PickerDialog` with `PickerList`, wired `G` through `useDialog()`, and included the `event.repeat` guard). Next, I'm rebasing and updating **PR #27** onto PR #26.

<details><summary>Tool calls</summary>

- `edit_file`: `src/hooks/useGridNavigation.ts`
- `edit_file`: `src/components/views/AppSidebar.tsx`
- `write_file`: `src/hooks/useTaskDialogs.tsx`
- `write_file`: `src/components/views/TeamTasksView.tsx`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Verify updated PR 27 on DialogProvider): `rm -rf .next && pnpm typecheck && pnpm lint && pnpm build`

</details>

Waiting for the PR #27 verification build to finish...

<details><summary>Tool calls</summary>

- `run_command` (Commit and push updated PR 27): `pnpm exec prettier --write src/lib/shortcuts/grid-navigation.ts src/hooks/useGridNavigation.ts src/hooks/useTaskDialo...`

</details>

<details><summary>Tool calls</summary>

- `update_steps`: 5 steps
- `run_command` (Reset GCAI-28 onto PR 27 and restore quick-view notice support): `git checkout -B teagenkiel/gcai-28-task-field-menus-and-assign-to-me teagenkiel/gcai-27-arrow-key-movement-and-card-k...`

</details>

Updated **[PR #27](https://github.com/teagenkiel/gc-linear-lite/pull/27)** onto PR #26 (`TeamTasksView` is now 210 lines with zero mounted dialogs, and `useGridNavigation` respects `data-restoring-focus` so returning focus to an unselected card never re-selects it). Next, I'll update **PR #28** onto PR #27, migrating task field menus to `PickerList` + `useDialog()` and addressing its review comments.

<details><summary>Tool calls</summary>

- `edit_file`: `src/components/views/AppSidebar.tsx`
- `write_file`: `src/hooks/mutations/useUpdateTask.ts`
- `write_file`: `src/lib/shortcuts/task-field-picker.tsx`
- `write_file`: `src/hooks/useTaskFieldShortcuts.tsx`
- `edit_file`: `src/hooks/useGridNavigation.ts`
- `edit_file`: `src/components/views/TeamTasksView.tsx`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Verify updated PR 28 on DialogProvider): `rm -rf .next && pnpm typecheck && pnpm lint && pnpm build`

</details>

<details><summary>Tool calls</summary>

- `edit_file`: `src/hooks/mutations/useUpdateTask.ts`
- `run_command` (Verify updated PR 28 on DialogProvider): `pnpm typecheck && pnpm lint && pnpm build`

</details>

Waiting for the PR #28 verification build to finish...

<details><summary>Tool calls</summary>

- `run_command` (Commit and push updated PR 28): `pnpm exec prettier --write src/providers/TaskQuickViewProvider.tsx src/components/views/TaskQuickView.tsx src/compone...`

</details>

<details><summary>Tool calls</summary>

- `update_steps`: 5 steps
- `run_command` (Reset GCAI-29 onto PR 28 and restore view changes): `git checkout -B teagenkiel/gcai-29-filter-launcher-shortcut-help-and-keycap teagenkiel/gcai-28-task-field-menus-and-a...`

</details>

Updated **[PR #28](https://github.com/teagenkiel/gc-linear-lite/pull/28)** onto PR #27 (extracted `useTaskFieldShortcuts` + `task-field-picker.tsx` dispatching `PickerList` through `useDialog()`, added per-field concurrent patch merging in `useUpdateTask`, deferred background errors while a dialog is open, and updated the non-member hint copy).

Next, I'm updating **PR #29** onto PR #28 with `ShortcutHelpContent` and `useFilterLauncher` dispatched through `useDialog()`, plus its review fixes.

<details><summary>Tool calls</summary>

- `write_file`: `src/components/views/ShortcutHelpContent.tsx`
- `edit_file`: `src/components/views/AppSidebar.tsx`
- `edit_file`: `src/components/views/FilterMultiSelect.tsx`
- `edit_file`: `src/components/views/TeamFilterBar.tsx`
- `edit_file`: `src/components/views/SavedViewSelector.tsx`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Inspect AppSidebar diff on PR 29): `git diff src/components/views/AppSidebar.tsx`
- `edit_file`: `src/components/views/SavedViewControl.tsx`
- `edit_file`: `src/hooks/useGridNavigation.ts`
- `write_file`: `src/hooks/useFilterLauncher.tsx`
- `edit_file`: `src/components/views/TeamTasksView.tsx`

</details>

<details><summary>Tool calls</summary>

- `edit_file`: `src/components/views/AppSidebar.tsx`
- `run_command` (Verify updated PR 29 on DialogProvider): `rm -rf .next && pnpm typecheck && pnpm lint && pnpm build`

</details>

Waiting for the PR #29 verification build to finish...

<details><summary>Tool calls</summary>

- `run_command` (Commit and push updated PR 29 and inspect stack): `pnpm exec prettier --write src/components/views/ShortcutHelpContent.tsx src/components/views/AppSidebar.tsx src/compo...`
- `update_steps`: 5 steps

</details>

Done — the global dialog host is in place, documented in [code-standards.md](file:///Users/teagenkiel/workspace/gc-linear-lite/docs/code-standards.md), and all four Chunk 6 PRs have been updated onto it (with all review comments across #26–#29 addressed).

### Updated PR stack (merge order)

| Order | PR | Base → Head | Summary |
|---|---|---|---|
| 1 | **[PR #30](https://github.com/teagenkiel/gc-linear-lite/pull/30)** *(new)* | `main` → `refactor/global-dialog-provider` (`77262d5`) | Added [DialogProvider.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/providers/DialogProvider.tsx) + [useDialog.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useDialog.ts) as the workspace's single `<Dialog>` host (dispatch `key`, automatic focus capture/restoration with `data-restoring-focus`, `isDialogOpenRef`, `registerBeforeClose`). Replaced `SaveViewDialog` → [SaveViewForm.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/forms/SaveViewForm.tsx) and `TaskDialog` → [TaskDialogContent.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/forms/TaskDialogContent.tsx), removed `isAnyDialogOpenRef` prop-drilling, and added the **Dialogs** section to [code-standards.md](file:///Users/teagenkiel/workspace/gc-linear-lite/docs/code-standards.md). |
| 2 | **[PR #26](https://github.com/teagenkiel/gc-linear-lite/pull/26)** | `refactor/global-dialog-provider` → `teagenkiel/gcai-26-shortcut-registry-and-shared-picker` (`0fe1ae6`) | Replaced `PickerDialog` with [PickerList.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/primitives/PickerList.tsx) (251 lines, `↑`/`↓`/`Enter`/shortcut keys only, dispatched via `useDialog()`), wired `G` and `C`, and added `allowRepeat` in [ShortcutRegistryProvider.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/providers/ShortcutRegistryProvider.tsx) to ignore `event.repeat` for non-repeating shortcuts. |
| 3 | **[PR #27](https://github.com/teagenkiel/gc-linear-lite/pull/27)** | `GCAI-26` → `teagenkiel/gcai-27-arrow-key-movement-and-card-keys` (`dece18d`) | Rebased [useGridNavigation.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useGridNavigation.ts), [useTaskDialogs.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useTaskDialogs.tsx), [TeamHomeStates.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamHomeStates.tsx), and [grid-navigation.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/lib/shortcuts/grid-navigation.ts) onto `DialogProvider`; `handleCardFocus` honors `data-restoring-focus` so closing a dialog onto an unselected card never re-selects it. |
| 4 | **[PR #28](https://github.com/teagenkiel/gc-linear-lite/pull/28)** | `GCAI-27` → `teagenkiel/gcai-28-task-field-menus-and-assign-to-me` (`55ccd9d`) | Extracted [useTaskFieldShortcuts.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useTaskFieldShortcuts.tsx) + [task-field-picker.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/lib/shortcuts/task-field-picker.tsx) dispatching `PickerList` via `useDialog()`, added per-field optimistic sequence merging in [useUpdateTask.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/mutations/useUpdateTask.ts), deferred background failure notices while another dialog is open, and updated the non-member hint copy. |
| 5 | **[PR #29](https://github.com/teagenkiel/gc-linear-lite/pull/29)** | `GCAI-28` → `teagenkiel/gcai-29-filter-launcher-shortcut-help-and-keycap` (`e850475`) | Replaced `ShortcutHelpDialog` with [ShortcutHelpContent.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/ShortcutHelpContent.tsx) (dispatched via `useDialog()`, space-free `useId()` region IDs), extracted [useFilterLauncher.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useFilterLauncher.tsx) with single `openFilterMenu` state and return-to-grid focus on close, and kept keycap hints on New task and the pinned quick-view. |

### Resulting footprint at the top of the stack (PR #29)
- [TeamTasksView.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamTasksView.tsx): **254 lines** (down from 1,367), with **0** local `<Dialog>` mounts.
- [PickerList.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/primitives/PickerList.tsx): **251 lines** (down from 547).
- [DialogProvider.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/providers/DialogProvider.tsx): **249 lines** — the single `<Dialog>` mounted in the workspace.

### Verification
Run cleanly (`rm -rf .next && pnpm typecheck && pnpm lint && pnpm build`) on **every** branch in the stack (#30, #26, #27, #28, #29) — all passed with 0 warnings and 0 errors.

## User (2026-12-21T05:30:02Z)

Ok now address the comments in pr #30

<details><summary>Tool calls</summary>

- `run_command` (Fetch review comments on PR 30): `gh api repos/teagenkiel/gc-linear-lite/pulls/30/comments && gh api repos/teagenkiel/gc-linear-lite/pulls/30/reviews &...`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `/Users/teagenkiel/.gemini/antigravity-cli/brain/8d2ddb19-3104-4ab1-9892-2ebdcfee7aa6/.system_generated/steps/416/output.txt`

</details>

<details><summary>Tool calls</summary>

- `update_steps`: 4 steps
- `run_command` (Checkout PR 30 branch): `git checkout refactor/global-dialog-provider`

</details>

I checked all three required fixes and both nits on **PR #30**. I'll fix them on `refactor/global-dialog-provider` first, then propagate the fixes and rebase PRs #26–#29 onto it:

1. **Failed edit recovery:** Track `lastClosedEditDialogKeyRef` so the edit-sync effect doesn't reopen a just-closed dialog while `?task=` clears from the URL, and pass `DialogCloseReason` so failed drafts are only cleared on explicit user dismissal.
2. **Failed create draft protection:** Have `openDialog` refuse to replace a dirty dialog (passing `"dismiss" | "replace"` to `beforeClose` guards), and surface a `"Reopen draft"` banner when a create fails while another dialog is open.
3. **Browser Back navigation:** Pass `reason: "navigation"` on `pathname` change so `handleCloseEditDialog` skips `setTaskIdentifier(null)` and doesn't redirect back to the old route.
4. **Nits:** Update `TaskDialog.tsx` reference in [code-standards.md](file:///Users/teagenkiel/workspace/gc-linear-lite/docs/code-standards.md) and drop unused `shouldSuppressReturnFocus` / `onOpenAutoFocus` from PR #30.

<details><summary>Tool calls</summary>

- `write_file`: `src/providers/DialogProvider.tsx`
- `edit_file`: `src/components/forms/TaskDialogContent.tsx`
- `edit_file`: `src/components/views/TeamTasksView.tsx`
- `edit_file`: `src/components/views/SavedViewControl.tsx`
- `edit_file`: `docs/code-standards.md`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `src/components/views/SavedViewControl.tsx`

</details>

<details><summary>Tool calls</summary>

- `edit_file`: `src/components/views/SavedViewControl.tsx`
- `edit_file`: `src/components/views/TeamTasksView.tsx`
- `update_steps`: 4 steps
- `run_command` (Verify PR 30 review fixes): `rm -rf .next && pnpm typecheck && pnpm lint && pnpm build`

</details>

Waiting for the PR #30 verification build to finish...

<details><summary>Tool calls</summary>

- `run_command` (Commit and push PR 30 review fixes): `pnpm exec prettier --write src/providers/DialogProvider.tsx src/components/forms/TaskDialogContent.tsx src/components...`

</details>

<details><summary>Tool calls</summary>

- `update_steps`: 4 steps
- `run_command` (Rebase PR 26 onto updated PR 30): `git checkout teagenkiel/gcai-26-shortcut-registry-and-shared-picker && git rebase refactor/global-dialog-provider`

</details>

Pushed the review fixes to **[PR #30](https://github.com/teagenkiel/gc-linear-lite/pull/30)** (`6aeadf0`). Next, I'll rebase PRs #26–#29 onto it so the fixes carry cleanly through the rest of the stack (including `useTaskDialogs.tsx` on PR #27 and introducing `shouldSuppressReturnFocus` only on PR #29 where the filter launcher needs it).

<details><summary>Tool calls</summary>

- `run_command` (Verify PR 26 and rebase PR 27 onto PR 26): `pnpm typecheck && pnpm lint && git push --force-with-lease origin teagenkiel/gcai-26-shortcut-registry-and-shared-pic...`

</details>

<details><summary>Tool calls</summary>

- `write_file`: `src/hooks/useTaskDialogs.tsx`
- `edit_file`: `src/components/views/TeamHomeStates.tsx`
- `write_file`: `src/components/views/TeamTasksView.tsx`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Finish PR 27 rebase, verify, push, and rebase PR 28): `git add src/hooks/useTaskDialogs.tsx src/components/views/TeamHomeStates.tsx src/components/views/TeamTasksView.tsx &...`

</details>

## User (2026-12-21T05:34:56Z)

I merged the dialog, rebase and update PR #26

<details><summary>Tool calls</summary>

- `run_command` (Fetch main, rebase PR 26, and retarget base to main): `git rebase --abort 2>/dev/null || true; git fetch origin main && git checkout teagenkiel/gcai-26-shortcut-registry-an...`

</details>

Awesome — I'll fetch the merged `main`, retarget PR #26's base to `main`, rebase `GCAI-26` onto `origin/main`, verify, and push.

<details><summary>Tool calls</summary>

- `run_command` (Rebase PR 26 cleanly onto squash-merged main): `git rebase --abort && git rebase --onto origin/main refactor/global-dialog-provider && gh pr edit 26 --base main && g...`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Verify rebased PR 26 on main): `rm -rf .next && pnpm typecheck && pnpm lint && pnpm build`
- `run_command` (Check PR 26 review comments): `gh api repos/teagenkiel/gc-linear-lite/pulls/26/comments --jq '.[] | {created_at, path, line, body}' && gh api repos/...`

</details>

Waiting for the PR #26 verification build to finish...

<details><summary>Tool calls</summary>

- `run_command` (Push rebased PR 26 and update PR description): `git push --force-with-lease origin teagenkiel/gcai-26-shortcut-registry-and-shared-picker && gh pr edit 26 --title "A...`

</details>

<details><summary>Tool calls</summary>

- `update_steps`: 4 steps

</details>

**[PR #26](https://github.com/teagenkiel/gc-linear-lite/pull/26)** (`teagenkiel/gcai-26-shortcut-registry-and-shared-picker`, commit `528e325`) is rebased cleanly onto `main` (`f1efafe`, with #30 merged), retargeted to base `main`, verified, and pushed:

- Built on the merged global [DialogProvider.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/providers/DialogProvider.tsx) (which automatically handles focus restoration on `Esc` for `G` Go to team).
- Uses the simplified [PickerList.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/primitives/PickerList.tsx) and includes the `allowRepeat` guard in [ShortcutRegistryProvider.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/providers/ShortcutRegistryProvider.tsx) for `event.repeat`.
- Verified with `pnpm typecheck`, `pnpm lint` (`oxlint && eslint .`), and clean `pnpm build` — all passed with 0 warnings and 0 errors.

Let me know when PR #26 is merged (or if you want me to rebase PRs #27–#29 next).

## User (2026-12-21T05:41:28Z)

I merged. Rebase PR #27 and update.

<details><summary>Tool calls</summary>

- `run_command` (Fetch main, retarget PR 27, and rebase onto main): `git fetch origin main && git branch -f main origin/main && gh pr edit 27 --base main && git checkout teagenkiel/gcai-...`

</details>

Fetching `main` (with #26 merged), retargeting PR #27's base to `main`, and rebasing `GCAI-27` (with the PR #30 edit-recovery and failed-create fixes carried into `useTaskDialogs.tsx` and `TeamHomeStates.tsx`).

<details><summary>Tool calls</summary>

- `linear/save_issue`: `{"id":"GCAI-26","state":"Done"}`
- `write_file`: `src/hooks/useTaskDialogs.tsx`
- `edit_file`: `src/components/views/TeamHomeStates.tsx`
- `write_file`: `src/components/views/TeamTasksView.tsx`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Complete PR 27 rebase and verify build): `pnpm exec prettier --write src/hooks/useTaskDialogs.tsx src/components/views/TeamHomeStates.tsx src/components/views/...`

</details>

Waiting for the PR #27 verification build to finish...

<details><summary>Tool calls</summary>

- `run_command` (Push rebased PR 27 and update PR description): `git push --force-with-lease origin teagenkiel/gcai-27-arrow-key-movement-and-card-keys && gh pr edit 27 --body "$(cat...`

</details>

**[PR #27](https://github.com/teagenkiel/gc-linear-lite/pull/27)** (`teagenkiel/gcai-27-arrow-key-movement-and-card-keys`, commit `ed882a7`) is rebased cleanly onto `main` (`01dcf0b`, with #30 and #26 merged), retargeted to base `main`, verified, and pushed (and **GCAI-26** marked **Done** in Linear):

- Carried all PR #30 fixes (`lastClosedEditDialogKeyRef`, `DialogCloseReason`, dirty-dialog replacement protection, and failed-create draft recovery banners) cleanly into [useTaskDialogs.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useTaskDialogs.tsx) and [TeamHomeStates.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamHomeStates.tsx).
- Includes all PR #27 review fixes and simplifications in [grid-navigation.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/lib/shortcuts/grid-navigation.ts), [useGridNavigation.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useGridNavigation.ts), and [TeamTasksView.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamTasksView.tsx).
- Verified with `pnpm typecheck`, `pnpm lint` (`oxlint && eslint .`), and clean `pnpm build` — all passed with 0 warnings and 0 errors.

Let me know when PR #27 is merged and I'll rebase PR #28 next!

## User (2026-12-21T05:47:05Z)

/code-simplification over PR #27

<details><summary>Tool calls</summary>

- `read_file`: `/Users/teagenkiel/.agents/skills/code-simplification/SKILL.md`
- `run_command` (Inspect PR #27 git diff stat): `git status --short && git diff --stat main..HEAD`
- `read_file`: `src/hooks/useTaskDialogs.tsx`
- `read_file`: `src/hooks/useGridNavigation.ts`
- `read_file`: `src/lib/shortcuts/grid-navigation.ts`
- `read_file`: `src/components/views/TeamHomeStates.tsx`
- `read_file`: `src/components/views/TeamTasksView.tsx`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Inspect remaining PR #27 file diffs): `git diff main..HEAD -- src/components/views/AppSidebar.tsx src/components/views/BacklogGrid.tsx src/components/views/...`
- `read_file`: `docs/code-standards.md`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `src/components/views/InFlightGrid.tsx`
- `run_command` (Search usages of PR #27 exports): `grep -rn "FailedEditBanners\|TeamHomeErrorBanner\|TeamHomeSkeleton\|useTaskDialogs\|useGridNavigation\|IN_FLIGHT_READ...`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `src/lib/types/task.ts`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `src/providers/TaskQuickViewProvider.tsx`
- `read_file`: `src/components/forms/TaskDialogContent.tsx`

</details>

<details><summary>Tool calls</summary>

- `edit_file`: `src/components/views/TeamHomeStates.tsx`
- `edit_file`: `src/components/views/TeamTasksView.tsx`
- `edit_file`: `src/components/views/TaskCard.tsx`
- `edit_file`: `src/providers/TaskQuickViewProvider.tsx`
- `edit_file`: `src/lib/shortcuts/grid-navigation.ts`

</details>

<details><summary>Tool calls</summary>

- `edit_file`: `src/components/views/TeamHomeStates.tsx`
- `edit_file`: `src/hooks/useTaskDialogs.tsx`
- `edit_file`: `src/hooks/useGridNavigation.ts`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Typecheck and lint PR #27): `pnpm typecheck && pnpm lint`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Typecheck and lint PR #27): `pnpm typecheck && pnpm lint`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `src/providers/DialogProvider.tsx`

</details>

<details><summary>Tool calls</summary>

- `edit_file`: `src/hooks/useTaskDialogs.tsx`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Format, typecheck, lint, and build PR #27): `pnpm prettier --write src/components/views/TaskCard.tsx src/components/views/TeamHomeStates.tsx src/components/views/...`

</details>

I've applied the simplifications across PR #27 and kicked off formatting, typecheck, lint, and build — formatting, typecheck, and lint all passed with zero errors, and `next build` is wrapping up now.

<details><summary>Tool calls</summary>

- `run_command` (Review simplification diff): `git diff --stat && git diff`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Commit and push PR #27 simplifications): `git add src/components/views/TaskCard.tsx src/components/views/TeamHomeStates.tsx src/components/views/TeamTasksView....`

</details>

Completed a code simplification pass over **PR #27** (`b59093b` on `teagenkiel/gcai-27-arrow-key-movement-and-card-keys`).

### What was simplified

- **[useTaskDialogs.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useTaskDialogs.tsx)**
  - Removed the now-redundant `lastEditedIdentifierRef` and `getEditReturnFocusElement` callback: `DialogProvider` stores each dialog's `getReturnFocusElement` closure on open, so closing over `editingTask.identifier` via a module-level `findEditReturnFocusElement` helper preserves exact return-focus behavior without extra ref state.
  - Grouped Edit-dialog and Create-dialog state/handlers into two contiguous sections instead of interleaving them.
  - Flattened the edit-sync `useEffect` with an early return on `!editingTask || !desiredEditDialogKey`, removing a level of nesting and a redundant `!editingTask` check.
  - Unified `openCreateTaskDialog` to accept `FailedCreateDraft` directly (avoiding shape translation in `handleCreateSubmit` and `reopenFailedCreate`), removed the redundant `?? null` on `editingTask.assignee`, and passed `handleCreateSubmit` directly to `onSubmit`.
- **[TeamHomeStates.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamHomeStates.tsx)** & **[TeamTasksView.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamTasksView.tsx)**
  - Extracted local `ErrorBanner` and `DraftRecoveryBanner` components to remove 3× duplicated alert banner markup and 2× duplicated `Reopen draft` / `Dismiss` button layouts.
  - Renamed `FailedEditBanners` to `TaskRecoveryBanners` (matching both failed create and failed edit banners) and made its create-draft props required, removing dead optional branches.
- **[useGridNavigation.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useGridNavigation.ts)**
  - Filtered optimistic/expanded tasks once into `visibleInFlightTasks` and `visibleBacklogTasks`, removing two boolean parameters and duplicate `!isOptimisticTask` filters from `getFirstReadingOrderTaskId`.
  - Extracted `recordFocusedCard` to deduplicate the 3-line focus bookkeeping shared by `focusTaskCard` and `handleCardFocus`, and combined the non-mutating early-return guards in `handleCardFocus`.
  - Collapsed the four intermediate visibility booleans and `let departedTaskId` block into `visibleTrackedAnchorId` and `departedTaskId`.
- **[grid-navigation.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/lib/shortcuts/grid-navigation.ts)**, **[TaskCard.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TaskCard.tsx)**, & **[TaskQuickViewProvider.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/providers/TaskQuickViewProvider.tsx)**
  - Simplified `findNearestHorizontal` candidate lookup to match `findNearestVertical`.
  - Replaced the nested `tabIndex` ternary in `TaskCard` with `!isOptimistic && isTabStop ? 0 : -1`.
  - Reused `clearSelection()` inside `closeQuickView()` instead of repeating its 4 reset statements.

### Intentionally left untouched
- Kept all PR #27 and PR #30 edge-case guards intact (`lastClosedEditDialogKeyRef`, `lastSubmittedEditSessionRef`, `DialogCloseReason` handling, `document.activeElement !== card` + `try/finally` focus suppression, `data-restoring-focus`, grid-relative + `contentX` anchors, `activeTaskId ?? getFocusedTaskCardId()`, and `allowRepeat: true`).
- Left the rest of [grid-navigation.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/lib/shortcuts/grid-navigation.ts) and [TeamTasksView.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamTasksView.tsx) untouched since they were already clean.

### Verification
- `pnpm typecheck`, `pnpm lint` (`oxlint` + `eslint`: 0 warnings, 0 errors), `pnpm prettier`, and `pnpm build` all passed cleanly, and commit `b59093b` has been pushed to PR #27.

## User (2026-12-21T05:53:41Z)

I merged. Rebase and update the next pr

<details><summary>Tool calls</summary>

- `run_command` (Update local main branch): `git fetch origin && git checkout main && git pull --ff-only origin main && git log -n 3 --oneline`
- `run_command` (Inspect PR #28 metadata): `gh pr view 28 --json number,title,baseRefName,headRefName,state,url,body`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Inspect PR #28 commit history): `git log --oneline teagenkiel/gcai-28-task-field-menus-and-assign-to-me -n 8`
- `read_file`: `src/components/primitives/PickerList.tsx`
- `read_file`: `docs/chunks/06-keyboard-first.md`
- `run_command` (Find PickerList usages on main): `grep -rn "PickerList" src/`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Inspect PR #28 commit diff stat): `git show --stat 55ccd9d`
- `run_command` (Inspect PR #28 quick-view and mutation changes): `git show 55ccd9d -- src/hooks/mutations/useUpdateTask.ts src/providers/TaskQuickViewProvider.tsx src/components/views...`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Rebase PR #28 onto main): `git rebase --onto main dece18d teagenkiel/gcai-28-task-field-menus-and-assign-to-me`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `src/providers/TaskQuickViewProvider.tsx`
- `read_file`: `src/hooks/useTaskFieldShortcuts.tsx`
- `read_file`: `src/lib/shortcuts/task-field-picker.tsx`
- `read_file`: `src/hooks/mutations/useUpdateTask.ts`

</details>

<details><summary>Tool calls</summary>

- `edit_file`: `src/providers/TaskQuickViewProvider.tsx`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Finish rebasing PR #28 onto main): `git add src/providers/TaskQuickViewProvider.tsx && git -c core.editor=true rebase --continue`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Continue PR #28 rebase): `GIT_EDITOR=true git rebase --continue`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Inspect rebased PR #28 modified files): `git diff main..HEAD -- src/components/views/TeamTasksView.tsx src/hooks/useGridNavigation.ts src/components/views/Tas...`
- `run_command` (Check PR #28 comments and reviews): `gh pr view 28 --comments --json comments,reviews`
- `run_command` (Typecheck, lint, and build rebased PR #28): `rm -rf .next && pnpm typecheck && pnpm lint && pnpm build`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Fetch PR #28 review comments): `gh pr view 28 --json comments,reviews && gh api repos/teagenkiel/gc-linear-lite/pulls/28/comments`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `/Users/teagenkiel/.gemini/antigravity-cli/brain/8d2ddb19-3104-4ab1-9892-2ebdcfee7aa6/.system_generated/steps/558/output.txt`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Check usages of UpdateTaskVariables.source): `grep -rn "quick-action\|\.source" src/`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Check usages of submittedSession): `grep -rn "submittedSession" src/`

</details>

<details><summary>Tool calls</summary>

- `edit_file`: `src/hooks/mutations/useUpdateTask.ts`
- `edit_file`: `src/hooks/useTaskFieldShortcuts.tsx`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Verify typecheck, lint, and build for PR #28): `pnpm typecheck && pnpm lint && pnpm build`

</details>

Rebased PR #28 onto `main` (resolving the `TaskQuickViewProvider` conflict cleanly) and removed the unused `source` / `submittedSession: 0` fields on quick-action updates. Typecheck and lint passed with zero errors; waiting for `next build` to finish before force-pushing and retargeting PR #28 to `main`.

<details><summary>Tool calls</summary>

- `run_command` (Amend and force-push rebased PR #28): `git add src/hooks/mutations/useUpdateTask.ts src/hooks/useTaskFieldShortcuts.tsx && git commit --amend --no-edit && g...`
- `run_command` (Retarget PR #28 to main and update description): `gh pr edit 28 --base main --body "$(cat <<'EOF' Implements [GCAI-28](https://linear.app/evenkeeled/issue/GCAI-28/task...`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `/Users/teagenkiel/.gemini/antigravity-cli/mcp/linear/save_issue.json`

</details>

<details><summary>Tool calls</summary>

- `linear/save_issue`: `{"id":"GCAI-27","state":"Done"}`

</details>

Rebased and updated **PR #28** ([https://github.com/teagenkiel/gc-linear-lite/pull/28](https://github.com/teagenkiel/gc-linear-lite/pull/28), `GCAI-28`) onto `main` (`c9fdf7d`), and moved `GCAI-27` to **Done** in Linear.

### What changed
- Rebased `teagenkiel/gcai-28-task-field-menus-and-assign-to-me` (`e427df7`) onto `main` and resolved the single conflict in [TaskQuickViewProvider.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/providers/TaskQuickViewProvider.tsx) (keeping `clearSelection()` inside `closeQuickView()` since `clearSelection()` now also clears `notice`).
- Removed the unused `source` field on `UpdateTaskVariables` in [useUpdateTask.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/mutations/useUpdateTask.ts) and made `submittedSession` optional so [useTaskFieldShortcuts.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useTaskFieldShortcuts.tsx) no longer passes `submittedSession: 0` or `source: "quick-action"`.
- Verified all three earlier PR #28 review items are already in place on `e427df7`:
  1. Per-task/per-field sequence tracking and field-level patch merging in [useUpdateTask.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/mutations/useUpdateTask.ts) so rapid back-to-back field updates don't clobber each other.
  2. Deferred quick-action error surfacing while a dialog/menu is open in [useTaskFieldShortcuts.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useTaskFieldShortcuts.tsx).
  3. Accurate non-member hint copy (`"Only team Members can be assigned tasks."`).
- Force-pushed (`--force-with-lease`), retargeted PR #28's base branch to `main`, and updated the PR description to match the `DialogProvider` + `PickerList` implementation.

### Verification
- `pnpm typecheck` — passed
- `pnpm lint` (`oxlint && eslint .`) — passed (0 warnings, 0 errors)
- `pnpm build` — passed

## User (2026-12-21T05:58:10Z)

/code-simplification

<details><summary>Tool calls</summary>

- `read_file`: `src/components/views/TaskQuickView.tsx`
- `read_file`: `src/components/views/AppSidebar.tsx`

</details>

<details><summary>Tool calls</summary>

- `edit_file`: `src/lib/shortcuts/task-field-picker.tsx`
- `edit_file`: `src/hooks/useTaskFieldShortcuts.tsx`
- `edit_file`: `src/hooks/mutations/useUpdateTask.ts`
- `edit_file`: `src/providers/TaskQuickViewProvider.tsx`
- `edit_file`: `src/components/views/AppSidebar.tsx`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Format, typecheck, lint, and build PR #28): `pnpm prettier --write src/components/views/AppSidebar.tsx src/hooks/mutations/useUpdateTask.ts src/hooks/useTaskField...`

</details>

Applied the simplifications across PR #28; Prettier, typecheck, and lint all passed with zero errors, and `next build` is wrapping up now.

<details><summary>Tool calls</summary>

- `run_command` (Check PR #28 simplification diff stat): `git diff --stat`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Commit and push PR #28 simplifications): `git add src/components/views/AppSidebar.tsx src/hooks/mutations/useUpdateTask.ts src/hooks/useTaskFieldShortcuts.tsx ...`

</details>

Completed a code simplification pass over **PR #28** (`49e9d33` on `teagenkiel/gcai-28-task-field-menus-and-assign-to-me`).

### What was simplified

- **[task-field-picker.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/lib/shortcuts/task-field-picker.tsx)** & **[useTaskFieldShortcuts.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useTaskFieldShortcuts.tsx)**
  - Replaced the 5-argument positional signatures (with a trailing boolean flag) on `buildTaskFieldPickerConfig` and `resolveTaskFieldPatch` with a named `TaskFieldContext` object.
  - Split the 153-line `buildTaskFieldPickerConfig` into five focused per-field builders (`buildStatusPicker`, `buildPriorityPicker`, `buildPointsPicker`, `buildAssigneePicker`, `buildTypePicker`) dispatched through an exhaustive `switch (field)`.
  - Converted `resolveTaskFieldPatch` from an `if` chain with implicit fallthrough to an exhaustive `switch (field)`.
- **[useUpdateTask.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/mutations/useUpdateTask.ts)**
  - Extracted `getOwnedFields` to remove duplicated sequence-ownership filtering across `onError` and `onSettled`.
  - Extracted `applyOptimisticPatch` so all three Task-patching helpers live together at module level and `onMutate` stays concise.
- **[TaskQuickViewProvider.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/providers/TaskQuickViewProvider.tsx)**
  - Stored `ScopedQuickViewNotice` as `{ pathname, notice }` to match `ScopedTaskId`, eliminating the `useMemo` and 3-field object reconstruction for `quickViewNotice`.
  - Reused `clearSelection()` inside `registerTeamSurface` when unregistering instead of duplicating its 5-line reset block.
- **[AppSidebar.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/AppSidebar.tsx)**
  - Removed the now-empty `handleCloseQuickView` pass-through wrapper and passed `onClose={closeQuickView}` directly.

### Intentionally left untouched
- Kept all 6 explicit `useShortcut` calls in [useTaskFieldShortcuts.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useTaskFieldShortcuts.tsx), the `!== undefined` checks in `applyOptimisticPatch` (nullable `description`/`points` safety), and the `TaskQuickView.tsx` / `TeamTasksView.tsx` / `useGridNavigation.ts` diffs since they are already minimal and clean.

### Verification
- `pnpm typecheck`, `pnpm lint` (`oxlint && eslint .`: 0 warnings, 0 errors), `pnpm prettier`, and `pnpm build` all passed cleanly, and commit `49e9d33` has been pushed to PR #28.

## User (2026-12-21T06:02:31Z)

Did you address the comments?

<details><summary>Tool calls</summary>

- `run_command` (Check latest PR #28 comments and reviews): `gh pr view 28 --json comments,reviews && gh api repos/teagenkiel/gc-linear-lite/pulls/28/comments --jq '.[] | {id, pa...`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `src/hooks/mutations/useUpdateTask.ts`
- `read_file`: `src/hooks/useTaskFieldShortcuts.tsx`

</details>

Yes — all three review comments on PR #28 are addressed in the current branch (`49e9d33`):

1. **Concurrent quick edits reverting optimistic values (required fix):** Handled in [useUpdateTask.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/mutations/useUpdateTask.ts#L22-L108) and [useUpdateTask.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/mutations/useUpdateTask.ts#L166-L216) via per-task/per-field sequence tracking (`latestSeqByTaskField`) and `mergeTaskFields`, so `onSettled` and `onError` only write/roll back fields still owned by that mutation (plus `updatedAt`).
2. **Don't hijack selection while a field menu/dialog is open (optional):** Handled in [useTaskFieldShortcuts.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useTaskFieldShortcuts.tsx#L73-L107) — if `isDialogOpenRef.current` is true when a background save fails, the error is queued in `pendingErrorRef` and surfaced once `activeDialogKey` returns to `null`.
3. **Non-member assign hint wording (optional):** Updated to `"Only team Members can be assigned tasks."` in [useTaskFieldShortcuts.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useTaskFieldShortcuts.tsx#L211-L218).

## User (2026-12-21T06:03:17Z)

Merged. Rebase and update the next PR

<details><summary>Tool calls</summary>

- `run_command` (Update main and inspect PR #29 history): `git fetch origin && git checkout main && git pull --ff-only origin main && git log --oneline teagenkiel/gcai-29-filte...`
- `run_command` (Inspect PR #29 metadata and comments): `gh pr view 29 --json number,title,baseRefName,headRefName,state,url,body,comments,reviews && gh api repos/teagenkiel/...`
- `linear/save_issue`: `{"id":"GCAI-28","state":"Done"}`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Inspect PR #29 commits and diff stat): `git log --oneline teagenkiel/gcai-29-filter-launcher-shortcut-help-and-keycap -n 6 && git show --stat teagenkiel/gcai...`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Rebase PR #29 onto main): `git rebase --onto main 55ccd9d teagenkiel/gcai-29-filter-launcher-shortcut-help-and-keycap`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `src/hooks/useFilterLauncher.tsx`
- `read_file`: `src/components/views/ShortcutHelpContent.tsx`
- `run_command` (Inspect rebased PR #29 diff): `git diff main..HEAD -- src/components/views/AppSidebar.tsx src/components/views/FilterMultiSelect.tsx src/components/...`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `src/components/views/TeamFilterBar.tsx`
- `read_file`: `src/components/views/SavedViewControl.tsx`
- `read_file`: `src/components/views/SavedViewSelector.tsx`
- `read_file`: `src/components/views/TaskQuickView.tsx`

</details>

<details><summary>Tool calls</summary>

- `edit_file`: `src/providers/DialogProvider.tsx`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Typecheck, lint, and build rebased PR #29): `rm -rf .next && pnpm typecheck && pnpm lint && pnpm build`

</details>

Rebased PR #29 cleanly onto `main` and restored `shouldSuppressReturnFocus` in `DialogProvider` for the `F` filter launcher. Typecheck and lint passed with zero errors; waiting for `next build` to finish before amending, pushing, and retargeting PR #29 to `main`.

<details><summary>Tool calls</summary>

- `run_command` (Amend and force-push rebased PR #29): `git add src/providers/DialogProvider.tsx && git commit --amend --no-edit && git push --force-with-lease origin teagen...`
- `run_command` (Retarget PR #29 to main and update description): `gh pr edit 29 --base main --body "$(cat <<'EOF' Implements [GCAI-29](https://linear.app/evenkeeled/issue/GCAI-29/filt...`

</details>

Rebased and updated **PR #29** ([https://github.com/teagenkiel/gc-linear-lite/pull/29](https://github.com/teagenkiel/gc-linear-lite/pull/29), `GCAI-29`) onto `main` (`d820943`), and moved `GCAI-28` to **Done** in Linear.

### What changed
- Rebased `teagenkiel/gcai-29-filter-launcher-shortcut-help-and-keycap` (`c9c201c`) cleanly onto `main` (zero conflicts).
- Restored `shouldSuppressReturnFocus` on `DialogRequest` in [DialogProvider.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/providers/DialogProvider.tsx#L39-L43) and [DialogProvider.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/providers/DialogProvider.tsx#L220-L231) so [useFilterLauncher.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useFilterLauncher.tsx#L96) suppresses dialog focus restoration when transitioning from the `F` launcher to a filter dropdown.
- Verified all four earlier PR #29 review items are addressed on `c9c201c`:
  1. **Shortcut help focus restoration (required):** Dispatched via `DialogProvider` in [AppSidebar.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/AppSidebar.tsx#L223-L232), which captures and restores trigger focus on close.
  2. **`aria-labelledby` space-free heading IDs (required):** Uses `useId()` + index (`${headingBaseId}-${index}`) in [ShortcutHelpContent.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/ShortcutHelpContent.tsx#L19-L45).
  3. **Return focus to grid after filtering from `F` (optional):** Implemented via `focusTabStopCard` in [useGridNavigation.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useGridNavigation.ts#L428-L434) and `onMenuCloseAutoFocus` in [useFilterLauncher.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useFilterLauncher.tsx#L110-L122).
  4. **Single `openFilterMenu` state + required `TeamFilterBar` props (optional):** Implemented in [useFilterLauncher.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useFilterLauncher.tsx#L27-L148) and [TeamFilterBar.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamFilterBar.tsx#L31-L109).
- Force-pushed (`--force-with-lease`), retargeted PR #29's base branch to `main`, and updated the PR description.

### Verification
- `pnpm typecheck` — passed
- `pnpm lint` (`oxlint && eslint .`) — passed (0 warnings, 0 errors)
- `pnpm build` — passed

## User (2026-12-21T06:06:06Z)

/code-simplification

<details><summary>Tool calls</summary>

- `run_command` (Inspect PR #29 diff stat): `git diff --stat main..HEAD`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `src/lib/shortcuts/keys.ts`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `src/providers/ShortcutRegistryProvider.tsx`

</details>

<details><summary>Tool calls</summary>

- `edit_file`: `src/hooks/useFilterLauncher.tsx`
- `edit_file`: `src/components/views/AppSidebar.tsx`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Format, typecheck, lint, and build PR #29): `pnpm prettier --write src/hooks/useFilterLauncher.tsx src/components/views/AppSidebar.tsx && pnpm typecheck && pnpm l...`

</details>

Applied the simplifications to PR #29; Prettier, typecheck, and lint all passed with zero errors, and `next build` is wrapping up now.

<details><summary>Tool calls</summary>

- `run_command` (Commit and push PR #29 simplifications): `git add src/hooks/useFilterLauncher.tsx src/components/views/AppSidebar.tsx && git commit -m "refactor: simplify filt...`

</details>

Completed a code simplification pass over **PR #29** (`1632ab7` on `teagenkiel/gcai-29-filter-launcher-shortcut-help-and-keycap`).

### What was simplified

- **[useFilterLauncher.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useFilterLauncher.tsx)**
  - Extracted the static launcher entries (`FILTER_DROPDOWN_OPTIONS`) and `buildFilterLauncherOptions(hasActiveFilters)` to module level so the `useShortcut` handler stays focused on dialog dispatch.
  - Removed the redundant `shortcutDisplay: "⇧P"` override on `Shift+P` (`formatShortcutKey("Shift+P")` already formats it as `"⇧P"`).
  - Replaced the unnecessary `useCallback` wrapper on internal-only `handleSelectAction` with a plain function declaration (matching `useTaskFieldShortcuts.tsx`).
- **[AppSidebar.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/AppSidebar.tsx)**
  - Removed the redundant `displayKeys: ["?"]` on the `shortcut-help` shortcut (`ShortcutRegistryProvider` already derives `["?"]` from `keys`).

### Intentionally left untouched
- [ShortcutHelpContent.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/ShortcutHelpContent.tsx), [TaskQuickView.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TaskQuickView.tsx), [TeamFilterBar.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamFilterBar.tsx), [FilterMultiSelect.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/FilterMultiSelect.tsx), [SavedViewControl.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/SavedViewControl.tsx), [SavedViewSelector.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/SavedViewSelector.tsx), [TeamTasksView.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamTasksView.tsx), [useGridNavigation.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useGridNavigation.ts), and [DialogProvider.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/providers/DialogProvider.tsx) are already clean and minimal — no churn needed.

### Verification
- `pnpm typecheck`, `pnpm lint` (`oxlint && eslint .`: 0 warnings, 0 errors), `pnpm prettier`, and `pnpm build` all passed cleanly, and commit `1632ab7` has been pushed to PR #29.

## User (2026-12-21T06:12:56Z)

I want to update some functionality. Let's not support editing the filters by keyboard first. This goes out of the way of the point of aiding the user in efficiency. Editing filters can be done by the mouse and the shortcut is supported by the saved views. What should be deleted, can we get rid of this entire PR?

You probably **don't** want to delete the entire PR, because PR #29 bundles three independent things:

1. **Filter launcher (`F`)** — ~65% of the PR (8 of 11 files)
2. **Shortcut help (`?` + sidebar "Shortcuts" button)** — [ShortcutHelpContent.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/ShortcutHelpContent.tsx) and [AppSidebar.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/AppSidebar.tsx)
3. **Keycap hints** — `C` on New task in [TeamTasksView.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamTasksView.tsx) and `S` / `P` / `T` / `⇧P` / `A` / `Enter` in the pinned quick-view in [TaskQuickView.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TaskQuickView.tsx)

### What gets deleted / reverted if we drop the filter launcher (`F`)
Everything added solely to remotely open and return focus from filter bar dropdowns goes away:
- **Delete:** [useFilterLauncher.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useFilterLauncher.tsx)
- **Revert completely (6 files):**
  - [DialogProvider.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/providers/DialogProvider.tsx) (`shouldSuppressReturnFocus`)
  - [useGridNavigation.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useGridNavigation.ts) (`focusTabStopCard`)
  - [FilterMultiSelect.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/FilterMultiSelect.tsx) (controlled `open`/`onOpenChange`/`onCloseAutoFocus`)
  - [TeamFilterBar.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamFilterBar.tsx) (`openFilterField`/`onOpenFilterFieldChange`/`getMenuProps`)
  - [SavedViewControl.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/SavedViewControl.tsx) (controlled menu props)
  - [SavedViewSelector.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/SavedViewSelector.tsx) (controlled menu props)
- **Trim:** Remove `useFilterLauncher` and the menu props from [TeamTasksView.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamTasksView.tsx) (leaving only the `C` keycap on New task).
- **Update doc:** Remove the `F` filter launcher entry from [06-keyboard-first.md](file:///Users/teagenkiel/workspace/gc-linear-lite/docs/chunks/06-keyboard-first.md) (or replace it if we add a Saved Views shortcut).

### Quick check before I make the edit
Which option do you want for PR #29?
1. **Shortcut help (`?`) + Keycap hints + a Saved Views picker shortcut** (e.g. `V` or `F` opens `PickerList` via `DialogProvider` listing "All tasks" + your Saved Views with `1`–`9` keys — just like `G` for teams, with zero dropdown control plumbing).
2. **Shortcut help (`?`) + Keycap hints only** (no filter or saved-view keyboard shortcut at all; PR shrinks to just 4 files).
3. **Close PR #29 entirely** (drop shortcut help and keycap hints too).

## User (2026-12-21T06:14:01Z)

2

<details><summary>Tool calls</summary>

- `run_command` (Remove filter launcher files and revert plumbing): `git rm src/hooks/useFilterLauncher.tsx && git checkout main -- src/providers/DialogProvider.tsx src/hooks/useGridNavi...`
- `edit_file`: `src/components/views/TeamTasksView.tsx`
- `edit_file`: `docs/chunks/06-keyboard-first.md`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Inspect trimmed PR #29 diff stat): `git status --short && git diff --stat main`
- `run_command` (Typecheck, lint, and build trimmed PR #29): `pnpm typecheck && pnpm lint && pnpm build`

</details>

Removed the filter launcher (`useFilterLauncher.tsx` and all 6 reverted plumbing files) and updated `docs/chunks/06-keyboard-first.md`. PR #29 is now down to 5 files (182 insertions / 46 deletions); typecheck and lint passed with zero errors, and `next build` is wrapping up now.

<details><summary>Tool calls</summary>

- `run_command` (Commit and push trimmed PR #29): `git add -A && git commit -m "refactor: drop F filter launcher and keep shortcut help + keycap hints only" && git push...`
- `run_command` (Update PR #29 title and description): `gh pr edit 29 --title "Add shortcut help dialog and keycap hints (GCAI-29)" --body "$(cat <<'EOF' Implements [GCAI-29...`

</details>

Updated **PR #29** ([https://github.com/teagenkiel/gc-linear-lite/pull/29](https://github.com/teagenkiel/gc-linear-lite/pull/29), `c266165`) to keep **shortcut help (`?`) and keycap hints only**:

### Removed / reverted
- Deleted `src/hooks/useFilterLauncher.tsx`.
- Reverted all filter-launcher plumbing in [DialogProvider.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/providers/DialogProvider.tsx), [useGridNavigation.ts](file:///Users/teagenkiel/workspace/gc-linear-lite/src/hooks/useGridNavigation.ts), [FilterMultiSelect.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/FilterMultiSelect.tsx), [TeamFilterBar.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamFilterBar.tsx), [SavedViewControl.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/SavedViewControl.tsx), and [SavedViewSelector.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/SavedViewSelector.tsx).
- Removed `useFilterLauncher` wiring from [TeamTasksView.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamTasksView.tsx).

### Remaining PR #29 scope (5 files, +182 / -46)
- [ShortcutHelpContent.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/ShortcutHelpContent.tsx) & [AppSidebar.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/AppSidebar.tsx): `?` shortcut + sidebar "Shortcuts" button dispatched via `DialogProvider`.
- [TaskQuickView.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TaskQuickView.tsx) & [TeamTasksView.tsx](file:///Users/teagenkiel/workspace/gc-linear-lite/src/components/views/TeamTasksView.tsx): decorative `Keycap` hints (`C` on New task; `S`, `P`, `T`, `⇧P`, `A`, `Enter` in the pinned quick-view).
- [06-keyboard-first.md](file:///Users/teagenkiel/workspace/gc-linear-lite/docs/chunks/06-keyboard-first.md): dropped the `F` filter launcher from the Chunk 6 spec.
- Updated the PR #29 title and description to match.

### Verification
- `pnpm typecheck`, `pnpm lint` (`oxlint && eslint .`: 0 warnings, 0 errors), `pnpm prettier`, and `pnpm build` all passed cleanly.

## User (2026-12-21T06:23:35Z)

Create a new branch and add this chat transcript to chat transcripts

<details><summary>Tool calls</summary>

- `run_command` (Update main and locate chat transcripts directory): `git fetch origin && git checkout main && git pull --ff-only origin main && ls -la docs/chat-transcripts/ chat-transcr...`
- `run_command` (Inspect prior chat transcript commits): `git log --grep="transcript" -n 5 --stat`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Inspect chat_transcripts naming and format): `ls -la chat_transcripts/ && head -n 60 chat_transcripts/$(ls -t chat_transcripts/ | head -n 1)`
- `run_command` (Inspect current conversation transcript log): `wc -l /Users/teagenkiel/.gemini/antigravity-cli/brain/8d2ddb19-3104-4ab1-9892-2ebdcfee7aa6/.system_generated/logs/tra...`

</details>

<details><summary>Tool calls</summary>

- `read_file`: `chat_transcripts/2026-12-20-1923-gcai-22-to-25-filters-and-saved-views-implementation.md`
- `read_file`: `chat_transcripts/2026-12-20-1902-team-home-polish-avatars-and-gcai-seed.md`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Inspect transcript_full.jsonl record types): `python3 -c ' import json from collections import Counter path = "/Users/teagenkiel/.gemini/antigravity-cli/brain/8d2d...`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Check tool call formatting in prior transcript): `grep -nE "^- \`(edit_file|write_file|run_command|call_mcp_tool|linear/)" chat_transcripts/2026-12-20-1923-gcai-22-to-...`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Create new branch for chat transcript): `git checkout -b docs/gcai-26-to-29-chat-transcript main`
- `write_file`: `/Users/teagenkiel/.gemini/antigravity-cli/brain/8d2ddb19-3104-4ab1-9892-2ebdcfee7aa6/scratch/export_transcript.py`

</details>

<details><summary>Tool calls</summary>

- `run_command` (Export and inspect chat transcript markdown): `python3 /Users/teagenkiel/.gemini/antigravity-cli/brain/8d2ddb19-3104-4ab1-9892-2ebdcfee7aa6/scratch/export_transcrip...`

</details>
