---
version: alpha
name: Spectral
description: A calm, light, keyboard-first workspace design system with navy actions, quiet surfaces, a thermal red-to-blue priority spectrum, and distinct status hues.
colors:
  primary: "#173C51"
  on-primary: "#FFFFFF"
  primary-hover: "#03202F"
  primary-pressed: "#041824"
  canvas: "#F5F4F1"
  surface: "#FFFFFF"
  surface-muted: "#F4F4F4"
  on-surface: "#0F0F0F"
  text-secondary: "#484848"
  text-disabled: "#636866"
  border: "#E4E5E4"
  border-control: "#838785"
  accent-soft: "#E5F5FD"
  accent-ink: "#215C78"
  focus: "#246A8D"
  success-surface: "#E7EFE5"
  success-ink: "#3F6A4B"
  warning-surface: "#F5ECCB"
  warning-ink: "#7A5A10"
  error-surface: "#F5E2DE"
  error-ink: "#8C2F24"
  priority-urgent-surface: "#FCEAE8"
  priority-urgent-ink: "#9E251B"
  priority-urgent-accent: "#C8372D"
  priority-high-surface: "#FDEEEB"
  priority-high-ink: "#B03A31"
  priority-high-accent: "#E88B83"
  priority-medium-surface: "#EBF2FC"
  priority-medium-ink: "#2F5C9B"
  priority-medium-accent: "#8CB2E3"
  priority-low-surface: "#E9F0FA"
  priority-low-ink: "#27508A"
  priority-low-accent: "#3D6EB5"
  priority-none-surface: "#F3F3F1"
  priority-none-ink: "#555957"
  priority-none-accent: "#6B6F6D"
  status-open-surface: "#EFEFED"
  status-open-ink: "#484C4A"
  status-open-accent: "#737875"
  status-in-progress-surface: "#FBF0D1"
  status-in-progress-ink: "#7A5508"
  status-in-progress-accent: "#A87508"
  status-in-review-surface: "#F2EBFA"
  status-in-review-ink: "#623494"
  status-in-review-accent: "#824BBF"
  status-verification-surface: "#FBEAF2"
  status-verification-ink: "#8C2355"
  status-verification-accent: "#B83B74"
  status-done-surface: "#E7F0E5"
  status-done-ink: "#2E613D"
  status-done-accent: "#3F8052"
typography:
  headline-lg:
    fontFamily: Inter
    fontSize: 1.5rem
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 1.125rem
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: -0.01em
  title-sm:
    fontFamily: Inter
    fontSize: 0.9375rem
    fontWeight: 600
    lineHeight: 1.45
  body-lg:
    fontFamily: Inter
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.6
  body-md:
    fontFamily: Inter
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.45
  label-md:
    fontFamily: Inter
    fontSize: 0.875rem
    fontWeight: 500
    lineHeight: 1.45
  label-sm:
    fontFamily: Inter
    fontSize: 0.75rem
    fontWeight: 600
    lineHeight: 1.5
  label-xs:
    fontFamily: Inter
    fontSize: 0.625rem
    fontWeight: 600
    lineHeight: 1
    letterSpacing: -0.01em
  caption:
    fontFamily: Inter
    fontSize: 0.75rem
    fontWeight: 400
    lineHeight: 1.5
  mono-sm:
    fontFamily: JetBrains Mono
    fontSize: 0.75rem
    fontWeight: 500
    lineHeight: 1.4
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  3xl: 48px
  sidebar-width: 272px
  task-card-size: 144px
  prose-max: 65ch
rounded:
  sm: 4px
  md: 6px
  lg: 12px
  full: 9999px
motion:
  state-change:
    duration: 150ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    timingFunction: ease-out
  surface-exit:
    duration: 150ms
    timingFunction: ease-in
components:
  sidebar:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    width: "{spacing.sidebar-width}"
    padding: "{spacing.md}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: 36px
    padding: "{spacing.md}"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
  button-primary-pressed:
    backgroundColor: "{colors.primary-pressed}"
    textColor: "{colors.on-primary}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: 36px
    padding: "{spacing.md}"
  button-secondary-hover:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.on-surface}"
  button-disabled:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.text-disabled}"
  button-icon:
    backgroundColor: transparent
    textColor: "{colors.text-secondary}"
    rounded: "{rounded.md}"
    size: 32px
  text-input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    height: 36px
    padding: "{spacing.md}"
  nav-item:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-secondary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: 32px
    padding: "{spacing.sm}"
  nav-item-current:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent-ink}"
  surface-panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
  item-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: "{spacing.md}"
  item-card-selected:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.on-surface}"
  keycap:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.text-secondary}"
    typography: "{typography.mono-sm}"
    rounded: "{rounded.sm}"
    padding: "{spacing.xs}"
  status-chip:
    backgroundColor: "{colors.status-open-surface}"
    textColor: "{colors.status-open-ink}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: "{spacing.sm}"
  status-chip-open:
    backgroundColor: "{colors.status-open-surface}"
    textColor: "{colors.status-open-ink}"
  status-chip-in-progress:
    backgroundColor: "{colors.status-in-progress-surface}"
    textColor: "{colors.status-in-progress-ink}"
  status-chip-in-review:
    backgroundColor: "{colors.status-in-review-surface}"
    textColor: "{colors.status-in-review-ink}"
  status-chip-verification:
    backgroundColor: "{colors.status-verification-surface}"
    textColor: "{colors.status-verification-ink}"
  status-chip-done:
    backgroundColor: "{colors.status-done-surface}"
    textColor: "{colors.status-done-ink}"
  priority-badge:
    backgroundColor: "{colors.priority-none-surface}"
    textColor: "{colors.priority-none-ink}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.sm}"
    padding: "{spacing.xs}"
  priority-badge-urgent:
    backgroundColor: "{colors.priority-urgent-surface}"
    textColor: "{colors.priority-urgent-ink}"
  priority-badge-high:
    backgroundColor: "{colors.priority-high-surface}"
    textColor: "{colors.priority-high-ink}"
  priority-badge-medium:
    backgroundColor: "{colors.priority-medium-surface}"
    textColor: "{colors.priority-medium-ink}"
  priority-badge-low:
    backgroundColor: "{colors.priority-low-surface}"
    textColor: "{colors.priority-low-ink}"
  popover:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: "{spacing.sm}"
---

# Spectral Design System

## Overview

**Spectral** is a calm, light, keyboard-first workspace design system. It pairs a warm cream canvas, crisp white surfaces, quiet 1px hairlines, and deliberate navy actions with an expressive semantic color system inspired by spectral analysis: a thermal red-to-blue priority ramp and non-overlapping status hues that make dense work immediately scannable without visual noise.

Visual restraint does the heavy lifting. Structural chrome stays neutral so priority heat, workflow status, keyboard focus, and selection stand out cleanly. The identity uses a simple geometric prism or spectrum-bar mark paired with **Spectral** set in Inter semibold.

## Colors

### Foundation & Chrome

- Use `canvas` behind the main workspace and `surface` for the sidebar, panels, cards, inputs, and menus. Use `surface-muted` for neutral fills, keycaps, and secondary hover states. Keep structural dividers at 1px in `border`.
- Reserve `primary` paired with `on-primary` for the main commitment action in a view or dialog. Deepen to `primary-hover` and `primary-pressed` on interaction.
- Use `accent-soft` paired with `accent-ink` for active navigation items, multi-selection highlights, and inline links.
- Use `on-surface` for titles and primary values, `text-secondary` for metadata and supporting labels, and `text-disabled` on `surface-muted` for unavailable controls.
- Use `border-control` where an outline identifies an interactive control. Use a 2px `focus` outline offset by 2px on keyboard focus so focus remains unmistakable across white, cream, pale-blue, and tinted surfaces.

### Priority Spectrum (Red → Blue)

Priority uses a four-level diverging red-to-blue ramp from deep crimson on the left through light red and light blue in the middle to deep slate blue on the right, plus a neutral tier when unprioritized. Every priority token ships as a triad: a soft tinted `surface`, a high-contrast `ink`, and a solid `accent` card fill.

- **Urgent (`priority-urgent-*`)**: Deep crimson — immediate attention (`on-primary` text on solid card).
- **High (`priority-high-*`)**: Light crimson / soft rose-red — next up (`on-surface` text on solid card).
- **Medium (`priority-medium-*`)**: Light slate / soft sky-blue — standard scheduled work (`on-surface` text on solid card).
- **Low (`priority-low-*`)**: Deep slate blue — nice to have / lower urgency (`on-primary` text on solid card).
- **None (`priority-none-*`)**: Neutral warm gray — unprioritized (`on-primary` text on solid card).

On cards in Team Home's grids, encode priority as a compact square tile (`task-card-size: 144px`) filled directly with its solid `priority-*-accent` color and high-contrast text (`on-primary` on deep endpoints and `none`, `on-surface` on light middle stops; no left stripe), making the red-to-blue gradient immediately apparent across dense grids. These cards are the one place priority may appear without a visible label, to keep dense grids clean: the card's accessible name must include the priority (e.g. "ENG-12, Urgent, Fix login redirect, 2 points"), and the quick-view always shows a labeled `priority-*-ink` badge paired with a decorative (`aria-hidden="true"`) priority emoji (`🚨` Urgent, `🔥` High, `🌊` Medium, `🧊` Low; none for None). Everywhere else, never convey priority through color alone.

### Status Workflow (Non-Overlapping Hues)

Status tokens intentionally use hues outside the priority spectrum so status and priority never compete or blur together:

- **Open (`status-open-*`)**: Stone / cool neutral.
- **In Progress (`status-in-progress-*`)**: Amber / gold.
- **In Review (`status-in-review-*`)**: Violet / plum.
- **Verification (`status-verification-*`)**: Berry / rose.
- **Done (`status-done-*`)**: Forest / sage green.

Pair each status surface with its matching ink, optional accent indicator dot, and an explicit text label. On Team Home's In Flight grid, each status row (`Verification`, `In Review`, `In Progress`) is tinted across the full row with its soft `status-*-surface` fill and anchored by a frozen vertical status label column on the left. Archived items stay visually quiet (muted neutral badge and reduced emphasis) while preserving their underlying status metadata.

### Feedback & Contrast

- Use `success-*`, `warning-*`, and `error-*` for system feedback, validation, and rollback notices.
- Maintain at least **4.5:1** contrast for all text/surface pairings and **3:1** for control borders, focus outlines, and accent indicators ([WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/#contrast-minimum)).

## Typography

- Use **Inter** (`system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` fallback) for all interface copy and headings.
- Use **JetBrains Mono** (`ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` fallback) via `mono-sm` for item identifiers (e.g. `ENG-14`), keyboard shortcut keycaps, and aligned numeric readouts.
- Use `headline-lg` for page titles, `headline-md` for major sections, and `title-sm` for panels or cards. Keep headings in sentence case.
- Default to compact interface density: `body-md` (14px) for rows, cards, and forms; `body-lg` (16px) for longer descriptions; `label-md` for buttons and form labels; `label-sm` for chips and badges; `caption` for timestamps and secondary metadata.
- Apply `tabular-nums` to counts, points, dates, and delivery metrics so columns stay vertically aligned.

## Layout

- Build on a **4px spacing grid**: `4–8px` for tightly related inline items, `12–16px` for control and card insets, and `24–32px` between major sections.
- Use a **left sidebar** (`sidebar-width: 272px` on desktop) as the primary navigation rail and contextual quick-view inspector. Hovering or focusing an item can swap the sidebar body to a full-height quick-view preview (with a brief intent delay so casual pointer movement does not flicker). On narrow viewports, move navigation into a dismissible drawer.
- Allow **dense grids and boards to expand fluidly** across the available workspace width with comfortable outer gutters (`24px` on wide screens, `16px` on narrow screens), scrolling horizontally inside an overflowing grid rather than forcing page-level overflow.
- Keep **reading text, descriptions, and form columns** capped around `prose-max` (`65ch`) so prose stays effortless to scan.
- Treat control heights as minimums and ensure interactive targets remain comfortable across keyboard, pointer, and touch input.

## Elevation & Depth

- Rely primarily on **surface tone and 1px `border` hairlines** to separate the sidebar, grids, rows, and cards — avoid heavy drop shadows on persistent panels.
- Use a subtle lift (`0 1px 2px #173C510F`) on interactive cards or floating toolbars when elevated above the canvas.
- Use a deeper overlay shadow (`0 8px 24px -8px #173C5129, 0 2px 6px #173C510F`) for popovers, menus, and dialogs, paired with a `#06111866` scrim behind modal dialogs.

## Shapes

- Use `rounded.sm` (4px) for keycaps and priority badges, `rounded.md` (6px) for buttons, inputs, nav items, and cards, `rounded.lg` (12px) for panels, popovers, and dialogs, and `rounded.full` (9999px) for status chips and avatars.
- Keep full-bleed structural dividers and sidebar edges crisp and square.
- Use a consistent outline icon set (Lucide) sized at `16px` alongside text and `18–20px` for standalone icon controls.
- **Task Type icons.** Every Task carries a fixed Task Type icon rendered in muted `text-text-secondary` (no semantic color tint) so it never competes with Priority or Status hues: `Sparkles` for **Feature**, `Bug` for **Bug**, and `Wrench` for **Chore**. Size at `12–14px` next to the Task Identifier on compact cards and `14–16px` alongside the explicit text label in quick-view, selects, and filters.

## Motion & Micro-interaction

- Use `state-change` (`150ms ease-out`) for hover fills, border transitions, selection rings, and quick-view swaps.
- Use `surface-enter` (`200ms ease-out`) when menus, tooltips, or dialogs appear, and `surface-exit` (`150ms ease-in`) on dismissal.
- Keep transitions subtle (opacity and 2–4px translate at most) and keep layout geometry stable during optimistic updates and state changes.
- Respect `prefers-reduced-motion`: collapse animations to immediate state changes.

## Voice & Content Strategy

- Write in concise, direct, verb-led language in sentence case (e.g., “New task,” “Move to In Review,” “Save view,” “Archive task”).
- Use the project's canonical domain vocabulary consistently: **Workspace**, **Team**, **Task**, **Status**, **Archived**, **Team Insights**, **Velocity**, **Cycle Time**, and **Bottleneck** (see `GLOSSARY.md`).
- In empty states, state clearly what belongs in the space and offer the primary starting action (with its keyboard shortcut where relevant).
- In error and optimistic-rollback states, state specifically what failed and preserve user input so nothing is lost.

## Components

- **Buttons & icon controls.** Use one filled `primary` button for a view's main action; keep secondary actions on `surface` with a 1px `border-control` outline. Icon buttons use a neutral hover fill, accessible name, and tooltip showing the action's shortcut when one exists.
- **Navigation & quick-view sidebar.** Highlight the active navigation item with `accent-soft`/`accent-ink` and `aria-current="page"`. Keep quick-view previews scannable (identifier in `mono-sm`, title, status chip, priority badge with decorative emoji, Task Type icon + label, assignee, description) without breaking keyboard focus.
- **Cards & dense grids.** Keep Team Home cards compact and square (`task-card-size`) with a clear visual hierarchy: solid `priority-*-accent` fill paired with AA-contrast typography (`on-primary` on deep stops, `on-surface` on light middle stops), including the Task Type icon next to the Task Identifier (no left stripe and no visible priority badge on Team Home grid cards; see Priority Spectrum), and selection indicated with an offset `on-surface` ring that preserves the card's priority hue and stays distinct from keyboard focus. In Flight grid rows tint with their matching `status-*-surface` token behind a frozen vertical status label column.
- **Chips, badges & keycaps.** Status uses rounded-full chips (`status-*`); priority uses compact rounded-sm badges (`priority-*`); keyboard shortcuts render in `keycap` (`mono-sm` on `surface-muted` with a subtle 1px `border`).
- **Fields & forms.** Place labels above inputs and helper or error text below. Use `border-control` at rest, `focus` on keyboard focus, and `error-ink` on validation errors while preserving entered values.
- **Menus, popovers & dialogs.** Built on Radix/shadcn primitives restyled through theme tokens. Trap focus inside modal dialogs, support `Escape` to dismiss (guarding unsaved drafts when appropriate), and restore focus to the trigger on close.

## Do's and Don'ts

- **Do** use the priority spectrum and status hues consistently and pair color with an explicit text label (the one exception is priority on Team Home grid cards; see Priority Spectrum).
- **Do** design keyboard focus, selection, hover, empty, loading, disabled, and error states alongside every default state.
- **Do** use theme tokens exclusively — add new tokens to `DESIGN.md` before introducing them in code.
- **Don't** mix priority hues with status hues or invent ad-hoc hex colors outside the token system.
- **Don't** add decorative gradients, heavy drop shadows on persistent panels, or unnecessary chrome that crowds dense grids.

This file follows the [Google Labs DESIGN.md specification](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md).
