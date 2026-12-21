const DISPLAY_KEY_MAP: Record<string, string> = {
  ArrowLeft: "←",
  ArrowRight: "→",
  ArrowUp: "↑",
  ArrowDown: "↓",
  Escape: "Esc",
  Enter: "Enter",
};

const EDITABLE_TAG_NAMES = new Set(["INPUT", "TEXTAREA", "SELECT"]);

const OVERLAY_SELECTOR = [
  '[role="dialog"]',
  '[role="alertdialog"]',
  '[role="menu"]',
  '[role="listbox"]',
  '[data-slot="dialog-content"]',
  '[data-slot="alert-dialog-content"]',
  '[data-slot="dropdown-menu-content"]',
  '[data-slot="select-content"]',
].join(", ");

export function formatShortcutKey(keySpec: string): string {
  if (keySpec.startsWith("Shift+")) {
    const rest = keySpec.slice("Shift+".length);
    return `⇧${formatShortcutKey(rest)}`;
  }

  const mapped = DISPLAY_KEY_MAP[keySpec];
  if (mapped) {
    return mapped;
  }

  if (keySpec.length === 1) {
    return keySpec.toUpperCase();
  }

  return keySpec;
}

function matchesKeyName(eventKey: string, expectedKey: string): boolean {
  if (expectedKey.length === 1) {
    return eventKey.toLowerCase() === expectedKey.toLowerCase();
  }

  return eventKey === expectedKey;
}

/**
 * Matches a single key specification against a KeyboardEvent.
 * Assumes modifier guards (meta/ctrl/alt) have already been checked.
 */
export function matchesShortcutKey(
  event: KeyboardEvent,
  keySpec: string,
): boolean {
  if (keySpec.startsWith("Shift+")) {
    return (
      event.shiftKey &&
      matchesKeyName(event.key, keySpec.slice("Shift+".length))
    );
  }

  // Punctuation like "?" requires Shift on some layouts (e.g. US Shift+/) and not on others.
  if (keySpec.length === 1 && !/^[a-z0-9]$/i.test(keySpec)) {
    return event.key === keySpec;
  }

  return !event.shiftKey && matchesKeyName(event.key, keySpec);
}

function isHtmlElement(target: EventTarget | null): target is HTMLElement {
  return (
    target !== null &&
    typeof target === "object" &&
    "tagName" in target &&
    "closest" in target &&
    typeof target.closest === "function"
  );
}

export function isEditableElement(target: EventTarget | null): boolean {
  if (!isHtmlElement(target)) {
    return false;
  }

  if (EDITABLE_TAG_NAMES.has(target.tagName)) {
    return true;
  }

  if (target.isContentEditable) {
    return true;
  }

  return (
    target.closest('[contenteditable="true"], [contenteditable=""]') !== null
  );
}

export function isOverlayOpen(): boolean {
  if (typeof document === "undefined") {
    return false;
  }

  return document.querySelector(OVERLAY_SELECTOR) !== null;
}

/**
 * Returns true when Enter or Space should be left to a native interactive control
 * (buttons, links, summary elements) rather than intercepted by a global shortcut.
 * Task cards (`button[data-task-id]`) are excluded so Enter can open the edit dialog.
 */
export function isNativeInteractiveControl(
  target: EventTarget | null,
): boolean {
  if (!isHtmlElement(target)) {
    return false;
  }

  const interactive = target.closest(
    'button, a[href], summary, [role="button"], [role="link"]',
  );
  return interactive !== null && !interactive.hasAttribute("data-task-id");
}

export function shouldIgnoreGlobalShortcut(event: KeyboardEvent): boolean {
  if (event.defaultPrevented || event.isComposing) {
    return true;
  }

  if (event.metaKey || event.ctrlKey || event.altKey) {
    return true;
  }

  if (
    isEditableElement(event.target) ||
    isEditableElement(document.activeElement)
  ) {
    return true;
  }

  if (isOverlayOpen()) {
    return true;
  }

  if (
    (event.key === "Enter" || event.key === " ") &&
    isNativeInteractiveControl(event.target)
  ) {
    return true;
  }

  return false;
}
