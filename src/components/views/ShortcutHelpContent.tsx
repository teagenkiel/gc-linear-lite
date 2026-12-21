"use client";

import type React from "react";
import { useId, useMemo } from "react";

import { Keycap } from "@/components/primitives/Keycap";
import { useShortcutRegistry } from "@/hooks/useShortcutRegistry";
import type {
  RegisteredShortcutMeta,
  ShortcutGroup,
} from "@/lib/types/shortcut";
import { SHORTCUT_GROUP_ORDER } from "@/lib/types/shortcut";

type GroupedShortcuts = {
  group: ShortcutGroup;
  items: Array<RegisteredShortcutMeta>;
};

export const ShortcutHelpContent: React.FC = () => {
  const headingBaseId = useId();
  const { shortcuts } = useShortcutRegistry();

  const groupedShortcuts = useMemo<Array<GroupedShortcuts>>(() => {
    const visibleShortcuts = shortcuts.filter(
      (entry) => !entry.keys.includes(" "),
    );

    return SHORTCUT_GROUP_ORDER.map((group) => ({
      group,
      items: visibleShortcuts
        .filter((entry) => entry.group === group)
        .sort((a, b) => a.order - b.order || a.label.localeCompare(b.label)),
    })).filter((section) => section.items.length > 0);
  }, [shortcuts]);

  return (
    <div className="space-y-lg">
      {groupedShortcuts.map(({ group, items }, index) => {
        const headingId = `${headingBaseId}-${index}`;

        return (
          <section
            key={group}
            aria-labelledby={headingId}
            className="space-y-sm"
          >
            <h3
              id={headingId}
              className="border-border pb-xs text-label-sm text-text-secondary border-b"
            >
              {group}
            </h3>

            <ul role="list" className="space-y-xs">
              {items.map((shortcut) => (
                <li
                  key={shortcut.id}
                  className="gap-md flex items-center justify-between py-0.5"
                >
                  <span className="text-body-md text-on-surface">
                    {shortcut.label}
                  </span>
                  <span className="gap-xs flex shrink-0 items-center">
                    {shortcut.displayKeys.map((keyLabel, keyIndex) => (
                      <Keycap
                        key={`${shortcut.id}-${keyLabel}-${keyIndex}`}
                        decorative={false}
                      >
                        {keyLabel}
                      </Keycap>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
};
