---
version: alpha
name: Legal Workspace
description: A light, document-first design system with navy actions, quiet surfaces, and compact controls.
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
    fontSize: 1rem
    fontWeight: 600
    lineHeight: 1.5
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
  caption:
    fontFamily: Inter
    fontSize: 0.75rem
    fontWeight: 400
    lineHeight: 1.5
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  3xl: 48px
  header-height: 56px
  content-max: 1120px
  sources-width: 288px
rounded:
  sm: 4px
  md: 6px
  lg: 12px
  xl: 16px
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
  app-header:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    height: "{spacing.header-height}"
    padding: "{spacing.lg}"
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
    size: 36px
  text-input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-lg}"
    rounded: "{rounded.md}"
    height: 40px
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
  work-panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: "{spacing.xl}"
  prompt-composer:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-lg}"
    rounded: "{rounded.xl}"
    padding: "{spacing.lg}"
  source-row:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-md}"
    padding: "{spacing.md}"
  source-row-hover:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.on-surface}"
  status-chip:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.text-secondary}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: "{spacing.sm}"
  status-chip-success:
    backgroundColor: "{colors.success-surface}"
    textColor: "{colors.success-ink}"
  status-chip-warning:
    backgroundColor: "{colors.warning-surface}"
    textColor: "{colors.warning-ink}"
  status-chip-error:
    backgroundColor: "{colors.error-surface}"
    textColor: "{colors.error-ink}"
  popover:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: "{spacing.sm}"
---

# Legal Workspace Design System

## Overview

Make the workspace feel calm, precise, and approachable for people reviewing documents or drafting with AI. Give documents and output the largest uninterrupted areas. Use compact controls, quiet borders, and a navy action where the user is ready to commit. Reserve pale blue for selection and references.

The supplied GC AI capture gives the visual reference. Its HTML uses a light legacy theme at the root and newer styles in parts of the navigation and composer. The stylesheet establishes Inter, navy `#173C51`, white work surfaces, a light neutral canvas, compact 14px interface text, and 6px and 16px corners on controls and the composer. This guide uses the stylesheet's cream for the canvas and defines an original workspace with top navigation and a contextual source column. Give the app its own name, wordmark, icons, and screen copy.

## Colors

- Use `canvas` behind the workspace and `surface` for the header, reading surface, forms, and menus. Use `surface-muted` for neutral fills and secondary hover states. Keep dividing lines at 1px in `border`.
- Pair `primary` with `on-primary` on the main action. Deepen navy on hover and press. Pair `accent-soft` with `accent-ink` for current navigation and source references. Underline inline links in `accent-ink`.
- Use `on-surface` for titles, document text, and field values. Use `text-secondary` for supporting text and metadata. Use `text-disabled` for unavailable controls on `surface-muted`.
- Use `border-control` where the outline identifies an input or button. Use a 2px `focus` outline offset by 2px on keyboard focus. Keep focus visible at panel edges and on the white, cream, and pale-blue surfaces.
- Pair each status surface with its matching ink and a short label. Aim for 4.5:1 text contrast and 3:1 for essential control boundaries and state indicators against adjacent colors. [WCAG text contrast](https://www.w3.org/TR/WCAG22/#contrast-minimum), [WCAG non-text contrast](https://www.w3.org/TR/WCAG22/#non-text-contrast)

## Typography

Use Inter with `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` as fallbacks. Use `headline-lg` for the page title, `headline-md` for sections, and `title-sm` for a subsection or panel title. Keep headings in sentence case and let longer titles wrap.

Use `body-lg` for drafts, AI output, and text entry. Use `body-md` in navigation lists, document rows, and supporting UI. Use `label-md` for actions and form labels, `label-sm` for status labels and keycaps, and `caption` for timestamps and short file metadata. Use tabular numerals for aligned counts and dates.

## Layout

- Use the 4px spacing grid. Use 4–8px for related inline elements, 12–16px for control insets, and 24–32px between content groups. Give the reading text a maximum measure of `65ch`.
- Place global navigation in a white top bar with a 1px bottom divider and at least 16px of horizontal padding. Keep the product name at the start and global utilities at the end. The 56px header height is a minimum. Allow wrapping or use a labeled navigation menu when labels no longer fit.
- Center the work area inside the 1120px content width, with 32px outer gutters on wide screens, 24px from 768–1023px, and 16px below 768px. Begin with a left-aligned page title and its main action or status. Place the draft, result, or composer directly beneath that header in the page flow.
- At 1024px and wider, open relevant sources in a 288px column to the right of the work surface with a 24px gap. When a task has no sources, omit the column and keep the text at its reading measure. Below 1024px, put the source list in an in-flow disclosure before the work surface. Allow rows, filenames, and supporting text to wrap. Reflow at 320px without page-level horizontal scrolling.
- Treat token heights as minimums for text-bearing controls. Give touch controls 44px minimum target dimensions and let toolbars wrap as available width decreases.

## Elevation & Depth

Use tone and 1px dividers for the top bar, reading panels, lists, and source column. Give the composer a quiet shadow of `0 1px 2px #173C510F`. For a popover or dialog, use `0 8px 24px -8px #173C5129, 0 2px 6px #173C510F`. Behind a modal, use a `#06111866` scrim and preserve a clear focus boundary on the dialog.

## Shapes

Use `rounded.sm` for keycaps, `rounded.md` for controls and navigation items, `rounded.lg` for panels and overlays, and `rounded.xl` for the prompt composer. Use `rounded.full` for status chips. Keep full-width header edges and row dividers square. Use a consistent outline icon set with 16px icons alongside text and 20px icons for standalone controls.

## Motion & Micro-interaction

Use `state-change` for hover fills and border changes, `surface-enter` for menus and dialogs appearing, and `surface-exit` for dismissal. Fade overlays and limit slide effects to a few pixels. Keep the content position stable when actions change state or results arrive. Respect `prefers-reduced-motion` with immediate state changes and static progress indicators.

## Voice & Content Strategy

Write in plain, specific language. Use sentence case and lead actions with verbs such as “Add source,” “Review draft,” and “Copy link.” Use “source” for material attached to the work, “citation” for a reference within a result, and “draft” for editable generated text. Label a draft as reviewed only after a user explicitly marks it reviewed.

In empty states, explain what belongs in the space and give the user a starting action. In error states, describe the specific issue and a recovery step. For an oversized upload, state the app's file size limit and let the user choose another file. Use brief, truthful progress messages such as “Reading sources” and “Preparing draft.”

## Components

- **Buttons and icon controls.** Use a single filled navy button for the current task's main action. Give secondary buttons a white fill and visible 1px control border. Icon buttons use a neutral hover fill and an accessible name. Add tooltips on keyboard focus and pointer hover where the icon's meaning needs clarification. Use the disabled token treatment for unavailable actions and preserve button width during loading.
- **Navigation.** Use a pale-blue fill for the current top-bar item and mark it with `aria-current`. Keep text labels visible on wider screens. On narrow screens, the labeled menu keeps the same link names and order.
- **Fields.** Place labels above fields and place help or error text below. Use a 1px `border-control` outline and apply `error-ink` to the border during validation. Associate the error message with the field and retain the user's input.
- **Prompt composer.** Use a labeled multiline field inside an outlined white panel. Start with room for three lines and expand up to roughly one third of the visible viewport before scrolling within the field. Put attachments with file names on the lower left and the submit action on the lower right. Wrap the toolbar on narrow screens. Expose the loading state and preserve partially entered text on a failed submission.
- **Work panels and sources.** Start a result with its title and status, then show the content with headings and lists where appropriate. Use a flat source list with 1px row separators, a readable file name, and optional type or page metadata. Link citations to the specific source or passage and retain keyboard focus when the user closes a source preview.
- **Status chips and feedback.** Use a short status label inside a compact chip with about 4px vertical inset. Put actionable errors beside the related control. For loading, give the region a status message and reserve the space needed for the result. For an empty source list, offer the relevant action in the panel.
- **Menus and dialogs.** Use the popover surface, divider, and overlay shadow. Menus align to their trigger and remain within the viewport. For dialogs, place focus inside on open, contain it while modal, support Escape to dismiss, and restore focus to the trigger. Give dialogs a clear title and an accessible close control.

## Do's and Don'ts

- Do use navy deliberately, preserve a readable text measure, and pair every status color with a label.
- Do design the empty, loading, error, disabled, and keyboard-focus states alongside the default state.
- Don't add decorative gradients, deep shadows on persistent panels, or rounded containers around every row.
- Don't make a generated draft look approved or verified before the user has reviewed it.

This file follows the [Google Labs DESIGN.md specification](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md).
