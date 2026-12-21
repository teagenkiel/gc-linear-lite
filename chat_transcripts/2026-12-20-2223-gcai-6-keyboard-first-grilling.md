 ▐▛███▛█   Claude Code v2.1.353
▝▜██████▀  Opus 5.5 · Claude Pro
 ▝▝   ▝▝   ~/workspace/gc-linear-lite-gcai-6


❯ /clear                                                                        

❯ /grill-with-docs let's grill on the next chunk of work, the keyboard-first    
implementation.                                                                 

⏺ Skill(grilling)
  ⎿  Loaded skill

⏺ Skill(domain-modeling)
  ⎿  Loaded skill

  Searched for 1 pattern, read 2 files, ran 5 shell commands (ctrl+o to expand)

⏺ Chunk 5 is merged elsewhere, so this checkout is behind. I'll check what's
  really on origin/main before asking anything.

  Called linear 2 times, ran 1 shell command (ctrl+o to expand)

⏺ I've read the docs, the Team Home code and GCAI-6. Two things about the
  current state first:

  - This checkout is behind. Chunk 5 is merged on origin/main (filter bar, saved
    views, the "In Flight" rename), but team-home-fixes branched before it and
    has uncommitted changes. docs/chunks/05-filters-and-saved-views.md is also
    untracked and isn't on main. I'll grill against origin/main, since that's
    what this chunk will build on.
  - Chunk 4 (tests and CI) is still in the backlog. There's no test runner yet,
    which will matter when we get to tickets.

  Every other shortcut depends on this first question.

  ❓ Q1 - Which Task does a shortcut act on?

  Today a card can be focused (Tab), selected (pinned in the quick-view) or
  hovered, and these can be three different Tasks. For example, you select
  ENG-101, then move focus to ENG-107. The quick-view still shows ENG-101
  because the pinned Task wins. If you now press the "advance Status" key, which
  one moves?

  - A. Arrow keys move the selection. Focus and selection travel together, so
    the quick-view always shows the Task you're on, and shortcuts act on that
    Task. Enter is then free for something else, such as opening Edit.
  - B. Focus is a separate cursor. Arrows move only the focus, Enter selects,
    and shortcuts act on the focused card. This matches GCAI-6 as written, but
    you could change a Task while the quick-view shows a different one.
  - C. Focus moves, and shortcuts act only on the selected Task. This is the
    safest option, but every action needs an extra Enter first.

  ➡️ I recommend A. You always see the Task you're about to change, and there's
  only one "current Task" to understand. Hover stays a mouse-only preview that
  shortcuts ignore. The cost is that arrowing through cards always pins the
  quick-view, so the sidebar's team navigation stays hidden until you press
  Escape.

  Do you want A?

✻ Worked for 32s · done 9:48 PM

❯ Create a new worktree and branch for this grilling session for parallel work  

  Ran 1 shell command (ctrl+o to expand)

⏺ .claude/worktrees isn't gitignored here, so I'll put the worktree next to the
  repo to keep it out of your other session's git status and lint runs.

  Ran 1 shell command (ctrl+o to expand)

⏺ Entering worktree(/Users/teagenkiel/workspace/gc-linear-lite-gcai-6)
  ⎿  Switched to worktree on branch
     teagenkiel/gcai-6-chunk-6-keyboard-first
     /Users/teagenkiel/workspace/gc-linear-lite-gcai-6

⏺ The worktree is ready, and this session is now working in it:

  - Path: /Users/teagenkiel/workspace/gc-linear-lite-gcai-6
  - Branch: teagenkiel/gcai-6-chunk-6-keyboard-first, created from the latest
    origin/main, so it includes all the merged Chunk 5 code. It hasn't been
    pushed.
  - Not carried over: your work on team-home-fixes is untouched in the original
    checkout. That includes the Chunk 5 doc, which still isn't on main.
  - Before running the app here: this worktree has no .env or node_modules.
    Grilling only touches docs, so I haven't set those up.

  Back to the open question:

  ❓ Q1 - Which Task does a shortcut act on?

  - A. Arrow keys move the selection. Focus and selection travel together. The
    quick-view always shows the Task you're on, and shortcuts act on it.
  - B. Focus is a separate cursor. Arrows move only the focus, and shortcuts act
    on the focused card, even if the quick-view is pinned to a different Task.
  - C. Focus moves, and shortcuts act only on the selected Task. Every action
    needs an extra Enter first.

  ➡️ I recommend A. You always see the Task you're about to change. The cost is
  that arrowing through cards pins the quick-view, so team navigation stays
  hidden until you press Escape.

  Do you want A?

✻ Cooked for 13s · done 9:49 PM

❯ Before we continue grilling, I just want to point out that I'd like to mirror 
  Linear's actual keyboard first mappings as close as possible to the spectral  
  version.                                                                      
                                                                                
  Let's go with a for this question                                             

⏺ Recorded: A, with Linear's real shortcuts as the reference. I'll look those up
  rather than rely on memory.

  Called linear 3 times (ctrl+o to expand)

⏺ Web Search("Linear app keyboard shortcuts full list C create issue S status A
            assign I assign to me P priority G then navigation F filter ? help")
  ⎿  Did 1 search in 7s

  Called linear, ran 1 shell command (ctrl+o to expand)

⏺ Q1 is settled: arrow keys move the selection, and the quick-view follows it.

  Here is what Linear does, mostly from its own docs:

  ┌─────────────────┬────────────────────────┬─────────────────────────────┐
  │   Linear key    │         Action         │           Source            │
  ├─────────────────┼────────────────────────┼─────────────────────────────┤
  │ ↑ ↓ / J K       │ Move the highlight     │ docs                        │
  ├─────────────────┼────────────────────────┼─────────────────────────────┤
  │ Esc             │ Clear the selection    │ docs                        │
  ├─────────────────┼────────────────────────┼─────────────────────────────┤
  │ Space           │ Toggle peek preview    │ docs                        │
  ├─────────────────┼────────────────────────┼─────────────────────────────┤
  │ X,              │                        │                             │
  │ Shift+arrows,   │ Multi-select           │ docs                        │
  │ ⌘A              │                        │                             │
  ├─────────────────┼────────────────────────┼─────────────────────────────┤
  │ C               │ Create                 │ docs                        │
  ├─────────────────┼────────────────────────┼─────────────────────────────┤
  │ A / I           │ Assign menu / assign   │ docs                        │
  │                 │ to me                  │                             │
  ├─────────────────┼────────────────────────┼─────────────────────────────┤
  │ P               │ Priority menu          │ docs                        │
  ├─────────────────┼────────────────────────┼─────────────────────────────┤
  │ F               │ Filter                 │ docs                        │
  ├─────────────────┼────────────────────────┼─────────────────────────────┤
  │ T               │ Collapse a group       │ docs                        │
  │                 │ (while hovering)       │                             │
  ├─────────────────┼────────────────────────┼─────────────────────────────┤
  │ G then…, O      │ Go to / open           │ docs                        │
  │ then…           │                        │                             │
  ├─────────────────┼────────────────────────┼─────────────────────────────┤
  │ ?               │ Shortcut help          │ changelog                   │
  ├─────────────────┼────────────────────────┼─────────────────────────────┤
  │ S, Shift+E      │ Status menu, estimate  │ my memory only; worth       │
  │                 │ menu                   │ checking with ? in Linear   │
  └─────────────────┴────────────────────────┴─────────────────────────────┘

  This changes one thing I recommended in Q1. I said shortcuts should ignore
  hover, but in Linear, hovering highlights an issue and shortcuts act on it.
  For example, you can point at a card and press A to assign it.

  ❓ Q2 - Should shortcuts also work on a hovered card, as in Linear?

  Say nothing is selected and your mouse is over ENG-107, so the quick-view is
  previewing it. You press A.

  - A. Yes: shortcuts act on whichever Task the quick-view is showing. That's
    the selected Task if there is one, otherwise the hovered one. Pressing a
    shortcut on a hovered card also selects it, so the target can't change if
    the mouse drifts while a menu is open.
  - B. No: only a selected Task counts. Hover stays a preview, and A does
    nothing until you click or use the arrow keys.

  One difference from Linear remains under A. If ENG-101 is selected and you
  hover ENG-107, A still acts on ENG-101, because Chunk 3 decided that the
  selected Task wins over hover.

  ➡️ I recommend A. It matches Linear's point-and-press feel and keeps the
  safety rule from Q1: you only ever change the Task you can see in the
  quick-view.

  Do you want A?

  Sources: Select issues (https://linear.app/docs/select-issues), Issues
  (https://linear.app/docs/creating-issues), Assign and delegate issues
  (https://linear.app/docs/assigning-issues), Custom Views
  (https://linear.app/docs/custom-views), Project milestones
  (https://linear.app/docs/project-milestones), Reviews
  (https://linear.app/docs/reviews), Keyboard shortcuts help changelog
  (https://linear.app/changelog/2021-03-25-keyboard-shortcuts-help)

✻ Cogitated for 33s · done 9:52 PM

❯ Yes A is good                                                                 

⏺ Settled: shortcuts act on whichever Task the quick-view is showing, and 
  pressing one on a hovered card selects it.

  Next is how arrows move. Linear mostly has single-column lists, but Team Home
  has two different 2D layouts stacked: In Flight (Member columns × Status rows,
  with gaps and several cards in some cells) and the Backlog (a wrapping
  queue).

  ❓ Q3 - How do the arrow keys and J/K move through the grids?

  - A. Move by what you see.
    - ← → go to the next card in the same visual row, skipping empty cells. In
      Flight stops at the edges. In the Backlog, → at the end of a row continues
      to the start of the next, because it's a queue.
    - ↑ ↓ go to the horizontally closest card in the next row that has any
      cards. ↓ from the bottom of In Flight enters the Backlog, and ↑ from the
      top of the Backlog goes back.
    - J / K do the same as ↓ / ↑, as in Linear.
    - Collapsed sections are skipped, and the selected card always scrolls into
      view.
  - B. J/K step through every card in order, and arrows move by what you see. J
    would walk the Backlog in priority order (ENG-101, 102, 103…). That's useful
    for triage, but J and ↓ would then do different things, unlike in Linear.
  - C. Everything moves in one fixed order. This is the simplest to build, but ↓
    would move sideways in a grid, which feels broken.

  Where you start: with nothing selected, the first arrow press selects the
  hovered card if there is one. Otherwise it selects the first card in reading
  order: the top-left In Flight card, or the first Backlog card if In Flight is
  empty.

  ➡️ I recommend A, with that starting rule. It keeps Linear's J/K meaning, and
  → already covers B's use case by walking the Backlog in priority order.

  Do you want A?

✻ Cogitated for 8s · done 9:53 PM

❯ You can drop the j/k, You have to think that linear was built as a list only, 
  and it doesn't have a grid, so J and K don't really matter here.              

⏺ Settled: arrows move by what you see, with that starting rule, and no J/K.
  Linear does have boards too, but J/K only duplicate ↑/↓ there, so nothing is
  lost.

  Next is changing Status, where our docs and Linear disagree. Chunk 3 says the
  status shortcut will reuse the quick-view's one-step forward action (Start → …
  → Complete). As I remember it, Linear's S opens a menu of every status
  instead.

  ❓ Q4 - What does S do?

  - A. S opens a Status menu, as in Linear.
    - It lists all five Statuses with the current one checked. Pick with the
      arrows and Enter, or press 1–5.
    - It can move a Task backward or skip steps, which today requires the edit
      dialog.
    - This needs a new "set Status" mutation, because the existing one only
      moves forward one step.
  - B. S advances one step immediately. It's the fastest option and reuses
    existing code. However, a stray keypress moves a Task, and pressing it in
    Verification completes the Task and removes it from the grid, with no undo.
  - C. Both. S opens the menu and Shift+S advances one step.

  The Assignee rule under A: moving an Unassigned Task past Open assigns it to
  you, the same as Start does today. If you're not a Member of the Team, the
  options past Open are disabled with the hint "Assign someone to start".

  ➡️ I recommend A. It matches Linear, and S then Enter can still be the quick
  path if the menu opens with the next Status highlighted. That gives you B's
  speed in two keys, with a visible step before anything changes.

  Do you want A, with the next Status highlighted when the menu opens?
✻ Worked for 6s · done 9:54 PM

❯ Okay, let's set up a pattern here. For every task field, we should have an    
  associated key, and that brings up a menu. The arrow keys should be able to   
  select that new value quickly. Create this key dialog mapping pattern across  
  every task field.                                                             

⏺ That settles Q4 as well: S opens a menu. I'm applying the same pattern to
  every field, using Linear's key wherever it has one.

  The keys

  Field: Status
  Key: S
  Linear's key?: Yes*
  Menu options, in order: Open → In Progress → In Review → Verification → Done
  Highlighted on open: The next Status
  Number keys: 1–5
  ────────────────────────────────────────
  Field: Priority
  Key: P
  Linear's key?: Yes
  Menu options, in order: Urgent, High, Medium, Low, None
  Highlighted on open: Current value
  Number keys: 1–4, 0 for None
  ────────────────────────────────────────
  Field: Assignee
  Key: A
  Linear's key?: Yes
  Menu options, in order: You, other Members A–Z, Unassigned
  Highlighted on open: Current value
  Number keys: None; type a name
  ────────────────────────────────────────
  Field: Points
  Key: Shift+E
  Linear's key?: Yes*
  Menu options, in order: 1, 2, 3, 5, 8, Unestimated
  Highlighted on open: Current value
  Number keys: The value itself, 0 for Unestimated
  ────────────────────────────────────────
  Field: Task Type
  Key: T
  Linear's key?: No equivalent
  Menu options, in order: Feature, Bug, Chore
  Highlighted on open: Current value
  Number keys: 1–3

  *From memory; Linear's docs didn't confirm these two.

  Title and Description are free text, so they have no menu. They stay in the
  edit dialog, which gets its own key. I also stays as Linear's shortcut for
  "assign to me", with no menu.

  How every menu behaves
  - ↑ ↓ move the highlight, and nothing changes until you press Enter. A number
    key picks and saves in one press.
  - Choosing a value saves immediately and optimistically, then closes the menu.
    If the save fails, it rolls back and shows the error in the quick-view.
  - Esc closes the menu without changing anything and keeps the Task selected.
  - Afterwards, focus returns to the card, following it if it moved to another
    cell.
  - Options that would break the Assignee rule are disabled with a reason, such
    as Unassigned on an In Flight Task.

  ❓ Q5 - Are these the right keys, especially Points and Task Type?

  Those two are the judgement calls. Shift+E matches Linear's "estimate", but
  it's the only two-key combination in the set, and our glossary says Points
  rather than estimate. T is easy to remember, but Linear uses it to collapse
  groups, so collapsing sections wouldn't get that key.

  ➡️ I recommend the table as written. Shift+E will be familiar to Linear users,
  and changing a Task's type is more useful here than collapsing one of two
  sections.

  Do you want to go with this table?

✻ Crunched for 13s · done 9:59 PM

❯ Let's use something other than Shift+E. Let's just use E.                     

⏺ Settled: Points is E, and the rest of the table stands. That makes every field
  menu a single key.

  With E taken, the edit dialog needs a different key. Pressing Enter or Space
  on a card today acts like a click, so it selects or deselects. Arrows now
  handle selecting, which frees up both keys.

  ❓ Q6 - What do Enter, Space and Esc do on a card?

  ┌───────┬──────────────────────────────────────────────────┬──────────────┐
  │  Key  │                     Proposed                     │  In Linear   │
  ├───────┼──────────────────────────────────────────────────┼──────────────┤
  │ Enter │ Opens the full edit dialog for the current Task. │ Opens the    │
  │       │  This is how you reach Title and Description.    │ issue        │
  ├───────┼──────────────────────────────────────────────────┼──────────────┤
  │ Space │ Toggles the quick-view: closes it if the Task is │ Toggles peek │
  │       │  selected, opens it if not                       │              │
  ├───────┼──────────────────────────────────────────────────┼──────────────┤
  │       │ Backs out one layer at a time: first an open     │ Clears the   │
  │ Esc   │ menu or dialog, then the selection, which brings │ selection    │
  │       │  team navigation back to the sidebar             │              │
  └───────┴──────────────────────────────────────────────────┴──────────────┘

  - After Esc or Space closes the quick-view, focus stays on that card but
    nothing is selected. The next arrow press continues from there instead of
    jumping back to the top left. This also covers GCAI-6's "restore focus
    without re-triggering the preview".
  - Closing the edit dialog returns focus to the card with the Task still
    selected. Today focus returns to the quick-view's Edit button, where the
    arrow keys wouldn't move between cards.
  - Buttons keep their normal behaviour. If focus is on a real button, such as
    Edit or New task, Enter and Space press that button.
  - Mouse clicks don't change: clicking selects, and clicking again deselects.

  ➡️ I recommend all three as proposed. They match Linear, with our edit dialog
  standing in for its issue page.

  Do you want to go with these?

✻ Sautéed for 8s · done 10:00 PM

❯ Okay, let's not use E for points. Let's use another random key mapping. Let's 
  actually do Shift+P.                                                          

⏺ Updated: Points is Shift+P, next to P for Priority. Linear reportedly uses
  Shift+P for "add to project", but Spectral has no projects, so nothing
  clashes. The field keys are now S, P, Shift+P, A and T, plus I for assign to
  me.

  That leaves E free, but I'd still use Enter for the edit dialog because it
  matches Linear's "open issue". Q6 is still open:

  ❓ Q6 - What do Enter, Space and Esc do on a card?

  - Enter opens the edit dialog for the current Task. Closing the dialog returns
    focus to the card, with the Task still selected.
  - Space toggles the quick-view, like Linear's peek.
  - Esc backs out one layer at a time: first an open menu or dialog, then the
    selection. Focus stays on the card, so the next arrow press continues from
    there.

  Buttons still respond to Enter and Space as normal, and mouse clicks don't
  change.

  ➡️ I recommend all three as described.

  Do you want to go with these?

✻ Worked for 4s · done 10:01 PM

❯ How would space toggle a quick view?                                          

⏺ It would select or deselect the card you're on, since a selected Task is what
  keeps the quick-view open:

  1. You arrow to ENG-107. It's selected, and the sidebar shows its quick-view.
  2. You press Space. ENG-107 is deselected and the sidebar goes back to team
     navigation, but keyboard focus stays on the card.
  3. You press Space again. ENG-107 is selected and its quick-view returns.

  In practice, it adds little here. In Linear, peek is off until you ask for it,
  so Space matters. In Spectral, arrowing to a card already opens the
  quick-view, so Space mostly duplicates Esc for closing. Its only unique use is
  step 3, reopening without moving.

  It also costs nothing to build. Cards are native buttons, so Space already
  does this today, and turning it off would be the extra work. I'd keep that
  behaviour but leave it out of the shortcut help, so there's one less key to
  learn.

  ❓ Q6 (revised) - Are these the right card keys?

  - Enter opens the edit dialog. Closing it returns focus to the card, still
    selected.
  - Esc closes an open menu or dialog first, then the quick-view. Focus stays on
    the card.
  - Space keeps its built-in select/deselect behaviour and isn't advertised as a
    shortcut.

  ➡️ I recommend all three.

  Do you want to go with these?

✻ Churned for 5s · done 10:02 PM

❯ Looks good                                                                    

⏺ Settled. The next question is where the field menus appear, because that
  shapes the component they all share.

  ❓ Q7 - Where does a field menu open when you press its key?

  - A. Next to the card. A small menu pops up beside the selected card, flipping
    sides near a screen edge. Your eyes are already there, and it's obvious
    which Task will change.
  - B. In the quick-view, on the field itself. P opens the menu on the Priority
    badge in the sidebar. The fields could then be clickable too, giving mouse
    users the same menus. The catch is that you look away from the card for
    every change.
  - C. Centred on the screen, like a command palette. As I remember it, this is
    closest to Linear's keyboard menus. It gives one consistent position, but it
    covers part of the grid and needs a header naming the Task.

  In all three, the menu has a short header such as "Set priority · ENG-107",
  and it's the same component for all five fields.

  ➡️ I recommend A. These are quick, repeated changes, so keeping the menu
  beside the card means the least eye movement, and you can watch the card
  recolour or move when you press Enter. Making the quick-view fields clickable
  would be a nice follow-up, but it isn't keyboard work, so I'd leave it out of
  this chunk.

  Do you want A?

✻ Churned for 8s · done 10:08 PM

❯ Centered on the screen, let's re-use dialog here. Make the header be the task 
  identifier and action                                                         

⏺ Settled: field menus reuse our Dialog, centred on screen, with a header like 
  "ENG-107 · Set priority". All five fields share one component.

  Next are the shortcuts that don't act on a Task. C opens New task, as in
  Linear, and I'll take that as given. Filters need a decision: the filter bar
  has four dropdowns plus saved views, and Linear puts filtering on F.

  ❓ Q8 - How does F work?

  - A. F opens the same centred dialog, listing the filters.
    - The list is Assignee (A), Priority (P), Points (Shift+P), Task Type (T),
      Saved views (V) and Clear filters (C).
    - Pick one with the arrows and Enter, or press its letter. The field letters
      are the same ones you already know, so F then P filters by Priority.
    - Choosing a field closes the dialog and opens that field's existing
      dropdown in the filter bar, where the checkboxes already work by keyboard.
  - B. F moves focus to the filter bar. You then Tab between the dropdowns. It's
    the least work, but the slowest to use.
  - C. No shortcut. The filter bar is already reachable with Tab, just slowly
    from deep in the grid.

  If a filter hides the selected Task, the selection clears, as it does today.

  ➡️ I recommend A. It matches Linear, reuses the dialog from Q7 and the
  dropdowns from Chunk 5, and adds no new letters to memorise beyond F and V.

  Do you want A?

✻ Worked for 10s · done 10:09 PM

❯ Yeah let's go with a, but let's make it a pretty light version, shouldn't go  
  crazy here                                                                    

⏺ Settled: F is a thin launcher. It's a short list in the shared dialog that
  hands off to the existing filter dropdowns, with no filter logic of its own.

  I'll keep the same restraint for the last piece of navigation, which is
  switching teams. The sidebar shows teams only when no Task is selected, so by
  keyboard it's currently Esc, then a lot of Tab.

  ❓ Q9 - How do you switch teams from the keyboard?

  - A. G opens a "Go to team" dialog. It's the same shared list: your teams
    first, then the others, with your current team marked. Pick with the arrows
    and Enter, or press 1–9. Linear uses G as the first key of its "go to"
    sequences, such as G then I for Inbox. We only have teams to go to, so G
    goes straight to them.
  - B. Real G-then-letter sequences. This is closer to Linear, but needs timing
    logic for two-key sequences, and teams don't have natural single letters.
  - C. No shortcut. Use Esc and Tab.

  ➡️ I recommend A. It's another small list in a dialog we're already building.
  When Team Insights arrives in Chunk 7, it can be added to the same list.

  Do you want A?

✻ Sautéed for 5s · done 10:11 PM

❯ Sure, let's do it                                                             

⏺ Settled: G opens "Go to team" in the same shared list.

  Now, how do people discover all this?

  ❓ Q10 - Where do the shortcuts show up in the UI?

  - A. A help dialog plus a few hints where they're useful.
    - ? opens a read-only dialog listing every shortcut in three groups:
      Navigate, Change a Task, and General. It's generated from the shortcut
      registry, so it can't drift from what the keys really do.
    - A small "Shortcuts ?" button in the sidebar footer lets mouse users find
      it.
    - Keycaps appear on the New task button (C) and in the selected Task's
      quick-view: S on Status, P on Priority, ⇧P on Points, A on Assignee, T on
      Task Type and Enter on Edit.
  - B. The help dialog and footer button only. The rest of the UI stays cleaner,
    but people have to go looking for the keys.

  DESIGN.md already defines a keycap style, so A needs no new design tokens.

  ➡️ I recommend A. The quick-view is always open when the field keys work, so
  it teaches them at the right moment. For a demo, it also makes the
  keyboard-first idea visible without anyone opening the help.

  Do you want A?

✻ Sautéed for 5s · done 10:15 PM

❯ A sounds good                                                                 

⏺ Settled. The next question is about Tab. Every card is currently its own Tab
  stop, so on a team with 40 Tasks, getting past the grids takes 40 presses.

  ❓ Q11 - How should Tab treat the grids, now that arrows move between cards?

  - A. The grids are one Tab stop.
    - Tab enters at the card you were last on, or the starting card from Q3.
      Arrows move between cards, and the next Tab leaves the grids.
    - Landing on a card this way selects it, the same as arrowing to it, so
      focus and selection stay together as in Q1.
    - The section collapse buttons remain their own Tab stops.
  - B. Leave every card as a Tab stop. There's nothing to build, but anything
    after a card in the page takes many presses to reach, and Tab and the arrows
    become two competing ways to move.

  A is the standard accessible pattern for grids, known as "roving tabindex". It
  replaces two earlier decisions: Chunk 3's card-by-card Tab order, and
  GCAI-6's "preview on focus", since focusing a card now selects it. I'd update
  both docs.

  ➡️ I recommend A.

  Do you want A?

✻ Brewed for 8s · done 10:16 PM

❯ Sure yeah let's make it tab accessible                                        

⏺ Settled: the grids become one Tab stop, with arrows moving inside them.

  This last decision affects how I split the tickets. The scope doc says every
  chunk after Chunk 4 ships with tests, and the Chunk 5 doc repeats that. But
  Chunk 4 hasn't been started, so main has no test runner or CI, and Chunk 5
  merged without tests.

  ❓ Q12 - How do we handle tests for this chunk?

  - A. Add only Vitest, as part of this chunk's first ticket. Unit test the
    parts most likely to break without anyone noticing:
    - arrow movement across both grids: gaps, wrapping, crossing sections and
      collapsed sections
    - matching keys to shortcuts, including staying off while someone is typing

    These are pure functions, so they need no database or browser. Playwright,
    database tests and CI stay in Chunk 4.
  - B. Do Chunk 4 first. This is the order you originally planned and protects
    the most, but it delays a required feature.
  - C. No tests in this chunk. Check it by hand and catch up in Chunk 4.

  ➡️ I recommend A. Arrow movement has many edge cases that are tedious to check
  by hand and cheap to unit test. Chunk 4 then starts with its runner already
  in place.

  Do you want A?
✻ Sautéed for 7s · done 10:19 PM

❯ No tests for now                                                              

⏺ No tests in this chunk, then. Before I sum up, I want to check something I
  said in Q4: that the Status menu needs a new mutation.

  Ran 1 shell command (ctrl+o to expand)

⏺ I was wrong in Q4: no new mutation is needed. The edit dialog's existing
  useUpdateTask already saves a single field optimistically, rolls it back on
  failure and enforces the Assignee rule on the server. The field menus can use
  it as is, so this chunk needs no backend work.

  That was the last open decision. Here's everything together.

  Keys

  ┌────────────┬───────────────────────────────────────────────────────┐
  │    Key     │                        Action                         │
  ├────────────┼───────────────────────────────────────────────────────┤
  │ Arrows     │ Move the selection by what you see, across both grids │
  ├────────────┼───────────────────────────────────────────────────────┤
  │ Enter      │ Open the edit dialog                                  │
  ├────────────┼───────────────────────────────────────────────────────┤
  │ Esc        │ Close the menu or dialog, then the quick-view         │
  ├────────────┼───────────────────────────────────────────────────────┤
  │ S P ⇧P A T │ Set Status, Priority, Points, Assignee, Task Type     │
  ├────────────┼───────────────────────────────────────────────────────┤
  │ I          │ Assign to me                                          │
  ├────────────┼───────────────────────────────────────────────────────┤
  │ C          │ New task                                              │
  ├────────────┼───────────────────────────────────────────────────────┤
  │ F          │ Filter launcher                                       │
  ├────────────┼───────────────────────────────────────────────────────┤
  │ G          │ Go to team                                            │
  ├────────────┼───────────────────────────────────────────────────────┤
  │ ?          │ Shortcut help                                         │
  └────────────┴───────────────────────────────────────────────────────┘

  - Target: shortcuts act on the Task shown in the quick-view.
  - Menus: all use one shared, centred dialog, with a header like "ENG-107 · Set
    priority".
  - Hints: keycaps on New task and in the quick-view, plus a Shortcuts button in
    the sidebar footer.

  Details I filled in

  - Shortcuts are off while you're typing, while any dialog or menu is open, and
    when ⌘, Ctrl or Alt is held.
  - The registry is a small custom one with a single key listener and no new
    library. Keys can't be customised.
  - If you aren't a Member of the Team, I does nothing except show a hint.
  - When a Task leaves the grid (moved to Done), the selection clears and the
    next arrow press continues from the nearest card.
  - Out of this chunk: multi-select, command palette, undo, a section-collapse
    key and tests.

  Tickets

  ┌─────┬───────────────────────────────────────────────────────┬───────────┐
  │  #  │                        Ticket                         │ Blocked   │
  │     │                                                       │    by     │
  ├─────┼───────────────────────────────────────────────────────┼───────────┤
  │ 1   │ Shortcut registry and shared picker dialog, with C    │ —         │
  │     │ and G                                                 │           │
  ├─────┼───────────────────────────────────────────────────────┼───────────┤
  │ 2   │ Arrow movement, single Tab stop, Enter and Esc        │ 1         │
  ├─────┼───────────────────────────────────────────────────────┼───────────┤
  │ 3   │ Field menus and I                                     │ 1         │
  ├─────┼───────────────────────────────────────────────────────┼───────────┤
  │ 4   │ F launcher, ? help and keycap hints                   │ 1         │
  └─────┴───────────────────────────────────────────────────────┴───────────┘

  Tickets 2–4 can run in parallel once 1 is merged.

  If you confirm, I'll write docs/chunks/06-keyboard-first.md in this worktree,
  update the Chunk 3 and scope docs to match, and create the four tickets under
  GCAI-6 in Linear. I won't commit or push anything.

  Does this match your understanding, and should I write the docs and create the
  four Linear tickets?

✻ Churned for 15s · done 10:20 PM

❯ Yes sounds good! Create the tickets                                           

  Called linear, ran 1 shell command (ctrl+o to expand)

⏺ Bash(cat > docs/chunks/06-keyboard-first.md <<'E'
      # Chunk 6: Keyboard-first…)
  ⎿  diff --git a/docs/chunks/03-team-home.md b/docs/chunks/03-team-home.md
     index 219cea5..36bd46a 100644
     --- a/docs/chunks/03-team-home.md
     … +33 lines (ctrl+o to expand)
  ⎿  Created docs/chunks/06-keyboard-first.md +150
        1 +# Chunk 6: Keyboard-first                                     
        2 +                                                              
        3 +Decisions from the Keyboard-first deep-dive. Linear: GCAI-6. V
          +ocabulary                                                     
        4 +follows `GLOSSARY.md`; cross-cutting decisions live in `docs/s
          +cope.md`.                                                     
        5 +                                                              
        6 +## Goal                                                       
        7 +                                                              
        8 +Everything on Team Home can be done quickly from the keyboard.
          + Keys mirror                                                  
        9 +Linear wherever Linear has an equivalent; differences are note
          +d below.                                                      
       10 +                                                              
       11 +## Keys                                                       
       12 +                                                              
       13 +| Key | Action |                                              
       14 +|---|---|                                                     
       15 +| `←` `→` `↑` `↓` | Move the selection across both grids |    
       16 +| `Enter` | Open the edit dialog for the current Task |       
       17 +| `Esc` | Close the open menu or dialog, then the quick-view |
       18 +| `S` | Set Status |                                          
       19 +| `P` | Set Priority |                                        
       20 +| `Shift+P` | Set Points |                                    
       21 +| `A` | Set Assignee |                                        
       22 +| `T` | Set Task Type |                                       
       23 +| `I` | Assign to me |                                        
       24 +| `C` | New task |                                            
       25 +| `F` | Filter launcher |                                     
       26 +| `G` | Go to team |                                          
       27 +| `?` | Shortcut help |                                       
       28 +                                                              
       29 +- No `J`/`K`: in Linear they only duplicate `↓`/`↑`.          
       30 +- `Space` keeps its native button behaviour on a card (select/
          +deselect). It                                                 
       31 +  is not listed as a shortcut.                                
       32 +- Points is `Shift+P` rather than Linear's estimate key; Task 
          +Type has no                                                   
       33 +  Linear equivalent.                                          
       34 +                                                              
       35 +## The current Task                                           
       36 +                                                              
       37 +- **Arrow keys move the selection.** Focus and selection trave
          +l together,                                                   
       38 +  so the quick-view always shows the Task you're on.          
       39 +- **Shortcuts act on the Task the quick-view is showing:** the
          + selected                                                     
       40 +  Task, otherwise the hovered one. Using a shortcut on a hover
          +ed card                                                       
     … +110 lines (ctrl+o to expand)
  ⎿  Updated docs/chunks/03-team-home.md +4 -2
      105  - Keyboard: no shortcuts in this chunk (Chunk 6). Cards are na
           tive-focusable
      106    in Tab order (In Flight grid column by column, then the Back
           log in
      107    queue order) and Enter or Space selects, to meet the keyboar
           d-operable
      108 -  constraint.                                                 
      108 +  constraint. *Replaced by Chunk 6: the grids are one Tab stop
          +, arrows move                                                 
      109 +  the selection, and Enter opens the edit dialog.*            
      110  - Data: both grids read Chunk 2's team-tasks query with Done T
           asks left
      111    out. No polling.
      112 
     ...
      145    next Status: Open → In Progress → In Review → Verification →
            Done
      146    ("Complete").
      147  - It is a one-step mutation separate from the edit form (as th
           e Chunk 2 doc
      147 -  anticipated); Chunk 6's status shortcut will reuse it.      
      148 +  anticipated). Chunk 6's status shortcut opens a Status menu 
          +instead of                                                    
      149 +  reusing it.                                                 
      150  - The forward action is optimistic: the card moves at once via
            the TanStack
      151    cache; on a server error it rolls back and the quick-view sh
           ows an inline
      152    error.
  ⎿  Updated docs/scope.md +1
       99  ### 6. Keyboard-first
      100  Shortcuts for navigating, selecting, creating, changing status
           , and assigning;
      101  shortcut help overlay. Builds the shortcut registry (deferred
           from Foundation).
      102 +See `docs/chunks/06-keyboard-first.md`.                       
      103  *Required feature; operational efficiency.*
      104 
      105  ### 7. Team Insights — MVP, last in priority

  Called linear 5 times (ctrl+o to expand)

⏺ Bash(cat >> docs/chunks/06-keyboard-first.md <<'E'
      | GCAI-26 | Shortcut registry and shared picker dialog (`C`, `G`) | — | —
      |…)
  ⎿  - Multi-select, command palette, undo, a section-collapse key, and cli
     ckable
       quick-view fields.
     … +21 lines (ctrl+o to expand)
  ⎿  Updated docs/chunks/06-keyboard-first.md +7
      148 
      149  | Linear | Ticket | Blocked by | Parallel with |
      150  |---|---|---|---|
      151 +| GCAI-26 | Shortcut registry and shared picker dialog (`C`, `
          +G`) | — | — |                                                 
      152 +| GCAI-27 | Arrow-key movement and card keys | GCAI-26 | GCAI-
          +28, GCAI-29 |                                                 
      153 +| GCAI-28 | Task field menus and assign to me | GCAI-26 | GCAI
          +-27, GCAI-29 |                                                
      154 +| GCAI-29 | Filter launcher, shortcut help and keycap hints | 
          +GCAI-26 | GCAI-27, GCAI-28 |                                  
      155 +                                                              
      156 +GCAI-29's quick-view keycaps advertise keys from GCAI-27 and G
          +CAI-28, so                                                    
      157 +those hints should merge last.                                

⏺ The four tickets are in Linear under GCAI-6, and the Chunk 6 decisions are
  written up in the worktree. Nothing is committed or pushed.

  Ticket: GCAI-26
    (https://linear.app/evenkeeled/issue/GCAI-26/shortcut-registry-and-shared-pi
  cker-dialog)
  What it covers: Shortcut registry and shared picker dialog, with C and G
  Blocked by: —
  ────────────────────────────────────────
  Ticket: GCAI-27

  (https://linear.app/evenkeeled/issue/GCAI-27/arrow-key-movement-and-card-keys)
  What it covers: Arrow movement, single Tab stop, Enter and Esc
  Blocked by: GCAI-26
  ────────────────────────────────────────
  Ticket: GCAI-28
    (https://linear.app/evenkeeled/issue/GCAI-28/task-field-menus-and-assign-to-
  me)
  What it covers: S, P, ⇧P, A, T menus and I
  Blocked by: GCAI-26
  ────────────────────────────────────────
  Ticket: GCAI-29
    (https://linear.app/evenkeeled/issue/GCAI-29/filter-launcher-shortcut-help-a
  nd-keycap-hints)
  What it covers: F launcher, ? help and keycap hints
  Blocked by: GCAI-26

  Once GCAI-26 merges, the other three can run in parallel. GCAI-29's quick-view
  keycaps should merge last, so the UI never shows a key that doesn't work yet.

  Docs changed
  - New: docs/chunks/06-keyboard-first.md holds all the decisions, including the
    exception for shipping without tests.
  - Updated: the Chunk 3 doc now notes which keyboard decisions this replaces,
    and docs/scope.md links to the new doc.
  - GCAI-6: I replaced its "preview on focus" item and linked the new doc.

  Before you start GCAI-26
  - The tickets point to the Chunk 6 doc, so it needs to reach main first or
    anyone picking them up won't find it.
  - The Chunk 5 doc is still untracked in your original checkout. Your changes
    there also edit docs/scope.md and the Chunk 3 doc, so expect a small merge
    conflict.

  Want me to commit these docs and open a pull request for them?

✻ Brewed for 1m 16s · done 10:22 PM

❯ Give me a filename for this chat transcript first                             

  Ran 1 shell command (ctrl+o to expand)

⏺ 2026-12-20-2223-gcai-6-keyboard-first-grilling.md

  It goes in chat_transcripts/ and follows the date, time and topic pattern most
  of your files use. The time is now, 22:23 local.

✻ Cogitated for 6s · done 10:23 PM