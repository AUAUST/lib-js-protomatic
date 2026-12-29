import type { LayerHost } from "../../host/index.ts";
import { createMenu, type MenuEntry } from "../../menus/index.ts";
import type { ActionMenu, ActionMenuOptions } from "../apis/ActionMenu.ts";
import type { BarAction } from "../types/BarAction.ts";

export function createActionMenu(
  host: LayerHost,
  { extensions, around, beside, onMove, onTell }: ActionMenuOptions,
): ActionMenu {
  let isRunning = false;

  const menu = createMenu(host, {
    around,
    isHeld: () => isRunning,
    onMove,
    onClose: () => onTell(null),
  });

  async function press({ run }: BarAction): Promise<void> {
    const ending = run?.();

    if (!ending) {
      menu.close();

      return;
    }

    isRunning = true;
    onTell(null);

    const told = await ending;

    isRunning = false;

    if (!menu.isOpen()) {
      menu.open(listEntries, { beside }, false);
    }

    onTell(told);
  }

  function toEntry(action: BarAction): MenuEntry {
    const { actions, run, ...entry } = action;

    return {
      ...entry,
      ...(actions && { entries: () => actions().map(toEntry) }),
      ...(run && { run: () => void press(action) }),
    };
  }

  function offered(isPrimary: boolean): readonly MenuEntry[] {
    return extensions.flatMap(({ actions }, index) => {
      return actions()
        .filter((action) => (action.isPrimary ?? false) === isPrimary)
        .map((action) => ({
          ...toEntry(action),
          id: `${index}:${action.id}`,
        }));
    });
  }

  function listEntries(): readonly MenuEntry[] {
    return [
      ...offered(true),
      {
        id: "more",
        text: "⋯",
        label: "More",
        entries: () => offered(false),
      },
    ];
  }

  return {
    toggle(place) {
      if (menu.isOpen()) {
        menu.close();
      } else {
        menu.open(listEntries, place);
      }
    },
    close: menu.close,
    refresh: menu.refresh,
    bounds: menu.bounds,
    hasShortcut(code) {
      return [...offered(true), ...offered(false)].some(
        ({ shortcut }) => shortcut !== undefined && code === `Key${shortcut}`,
      );
    },
  };
}
