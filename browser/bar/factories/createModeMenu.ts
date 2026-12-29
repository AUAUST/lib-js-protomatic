import type { LayerHost } from "../../host/index.ts";
import { createMenu, type MenuEntry } from "../../menus/index.ts";
import type { ModeMenu, ModeMenuOptions } from "../apis/ModeMenu.ts";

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
          ...mode.actions.map(({ run, id, text, label }) => ({
            id,
            text,
            ...(label !== undefined && { label }),
            run: () => void run?.(),
          })),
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
