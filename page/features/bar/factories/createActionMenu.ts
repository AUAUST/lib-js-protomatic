import { filter, find, flatMap, map, some } from "@auaust/toolkit/array";

import { createMenu, type MenuEntry } from "#page/interface/menus";
import type { ActionMenu } from "#page/features/bar/apis";
import type {
  ActionMenuOptions,
  BarAction,
  BarField,
} from "#page/features/bar/types";
import type { LayerHost } from "#page/reading/host";

export function createActionMenu(
  host: LayerHost,
  {
    extensions,
    isKeptOpen,
    isHidden,
    around,
    beside,
    onMove,
    onTell,
  }: ActionMenuOptions,
): ActionMenu {
  let isRunning = false;

  function readField(): BarField | null {
    return find(extensions, ({ field }) => field !== undefined)?.field ?? null;
  }

  const menu = createMenu(host, {
    foot: () => {
      return readField()?.element ?? null;
    },
    around,
    isHeld: () => isRunning,
    onMove,
    onClose() {
      onTell(null);

      if (isKeptOpen) {
        menu.open(listEntries, { beside });
      }
    },
  });

  async function press({ run }: BarAction): Promise<void> {
    const ending = run?.();

    if (!ending) {
      return void menu.close();
    }

    isRunning = true;
    onTell(null);

    const told = await ending;

    isRunning = false;

    if (isHidden()) {
      return;
    }

    if (told === null) {
      return void menu.close();
    }

    if (!menu.isOpen()) {
      menu.open(listEntries, { beside }, false);
    }

    onTell(told);
  }

  function toEntry(action: BarAction): MenuEntry {
    const { actions, run, gathering: _, ...entry } = action;

    return {
      ...entry,
      ...(actions && { entries: () => map(actions(), toEntry) }),
      ...(run && { run: () => void press(action) }),
    };
  }

  function offered(isPrimary: boolean): readonly MenuEntry[] {
    return flatMap(extensions, ({ actions }, index) => {
      return map(
        filter(actions(), (action) => {
          return (action.isPrimary ?? false) === isPrimary;
        }),
        (action) => {
          return {
            ...toEntry(action),
            id: `${index}:${action.id}`,
          };
        },
      );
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
    toggle(place, isWriting) {
      if (menu.isOpen()) {
        return void menu.close();
      }

      menu.open(listEntries, place);

      if (isWriting) {
        readField()?.focus();
      }
    },
    close: menu.close,
    refresh: menu.refresh,
    bounds: menu.bounds,
    hasShortcut(code) {
      return some([...offered(true), ...offered(false)], ({ shortcut }) => {
        return shortcut !== undefined && code === `Key${shortcut}`;
      });
    },
  };
}
