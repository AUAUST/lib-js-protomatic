import { map } from "@auaust/toolkit/array";

import { createMenu, type MenuEntry } from "#page/interface/menus";
import { isHandheld } from "#page/interface/placing";
import { handheldQuery } from "#page/interface/placing/constants";
import type { ModeMenu } from "#page/features/bar/apis";
import type { BarAction, ModeMenuOptions } from "#page/features/bar/types";
import type { LayerHost } from "#page/reading/host";

function toEntry({ actions, run, ...entry }: BarAction): MenuEntry {
  return { ...entry, run: () => void run?.() };
}

export function createModeMenu(
  host: LayerHost,
  { read, beside, onTouch }: ModeMenuOptions,
): ModeMenu {
  const touch = matchMedia("(any-pointer: coarse)");

  const menu = createMenu(host, { isLasting: true });

  function listEntries(): readonly MenuEntry[] {
    const mode = read();

    return mode
      ? [
          toEntry(mode.ending),
          {
            id: "leave",
            text: "Cancel",
            run: mode.leave,
          },
          ...map(mode.actions, toEntry),
        ]
      : [];
  }

  function show(): void {
    if (!read() || !touch.matches) {
      menu.close();
    } else if (!menu.isOpen()) {
      menu.open(listEntries, isHandheld() ? { isAtBottom: true } : { beside });
    }
  }

  for (const query of [touch, matchMedia(handheldQuery)]) {
    query.addEventListener("change", () => {
      menu.close();
      onTouch();
    });
  }

  return { show, refresh: menu.refresh };
}
