import { map } from "@auaust/toolkit/array";

import { createMenu, type MenuEntry } from "#page/interface/menus";
import type { ModeMenu } from "#page/features/bar/apis";
import type { ModeMenuOptions } from "#page/features/bar/types";
import type { LayerHost } from "#page/reading/host";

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
          ...map(mode.actions, ({ run, id, text, label }) => {
            return {
              id,
              text,
              ...(label !== undefined && { label }),
              run: () => void run?.(),
            };
          }),
          {
            id: "leave",
            text: "Cancel",
            run: mode.leave,
          },
        ]
      : [];
  }

  function show(): void {
    if (!read() || !touch.matches) {
      menu.close();
    } else if (!menu.isOpen()) {
      menu.open(listEntries, { beside });
    }
  }

  touch.addEventListener("change", onTouch);

  return { show, refresh: menu.refresh };
}
