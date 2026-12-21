export const ShortcutGroup = {
  Navigate: "Navigate",
  ChangeTask: "Change a Task",
  General: "General",
} as const;

export type ShortcutGroup = (typeof ShortcutGroup)[keyof typeof ShortcutGroup];

export const SHORTCUT_GROUP_ORDER: ReadonlyArray<ShortcutGroup> = [
  ShortcutGroup.Navigate,
  ShortcutGroup.ChangeTask,
  ShortcutGroup.General,
];

export type ShortcutRegistration = {
  id: string;
  /** Key specs matched against KeyboardEvent, e.g. "c", "Shift+P", "?", "ArrowLeft". */
  keys: ReadonlyArray<string>;
  /** Keycap labels shown in the help dialog. Defaults to formatted keys. */
  displayKeys?: ReadonlyArray<string>;
  label: string;
  group: ShortcutGroup;
  /** Ordering hint within a group in the help dialog. */
  order?: number;
  /** Whether the shortcut is currently active for handling key presses. Defaults to true. */
  enabled?: boolean;
  /** Whether holding the key down should fire repeated keydown events. Defaults to false. */
  allowRepeat?: boolean;
  handler: (event: KeyboardEvent) => void;
};

export type RegisteredShortcutMeta = {
  id: string;
  keys: ReadonlyArray<string>;
  displayKeys: ReadonlyArray<string>;
  label: string;
  group: ShortcutGroup;
  order: number;
};
