import { filter, find, join, map, some } from "@auaust/toolkit/array";

import { createActionMenu } from "#page/features/bar/factories/createActionMenu.ts";
import { createHandle } from "#page/features/bar/factories/createHandle.ts";
import { createModeMenu } from "#page/features/bar/factories/createModeMenu.ts";
import { createOutcomePanel } from "#page/features/bar/factories/createOutcomePanel.ts";
import { createRestChoice } from "#page/features/bar/factories/createRestChoice.ts";
import { createSightReader } from "#page/features/bar/factories/createSightReader.ts";
import { describeRest } from "#page/features/bar/utils/describeRest.ts";
import { build } from "#page/interface/dom";
import { isHandheld, readView, type Point } from "#page/interface/placing";
import { readAltKey, readShortcut, type LayerHost } from "#page/reading/host";
import type { Bar } from "#page/features/bar/apis";
import type { BarExtension } from "#page/features/bar/ports";
import type { BarMode, BarOptions } from "#page/features/bar/types";

const style = `
button {
  min-height: 32px;
  padding: 0 12px;
  border: 0;
  border-radius: 5px;
  background: light-dark(#ececec, #333);
  color: inherit;
  font: inherit;
  cursor: pointer;
}
button:focus-visible {
  outline: 2px solid light-dark(#c43d0a, #ff7a47);
  outline-offset: 1px;
}
@media (any-pointer: coarse) {
  button {
    min-width: 44px;
    min-height: 44px;
  }
}
kbd {
  margin-inline-start: 6px;
  color: inherit;
  font: 400 11px/1 system-ui, sans-serif;
  opacity: .7;
}
`;

function middleOf({ x, y, width, height }: DOMRect): Point {
  return { x: x + width / 2, y: y + height / 2 };
}

export function createBar(host: LayerHost, { onOpen }: BarOptions = {}): Bar {
  const { root, onKey } = host;

  const extensions: BarExtension[] = [];

  const readSight = createSightReader();

  const handle = createHandle({ onPress: pressHandle, onDrag: follow });

  const rest = createRestChoice(showHandle);

  const outcome = createOutcomePanel(() => menu.bounds());

  const menu = createActionMenu(host, {
    extensions,
    around: [handle.element, outcome.element],
    beside: bounds,
    onOpen: () => void onOpen?.(),
    onMove: outcome.place,
    onTell: outcome.tell,
  });

  const modeMenu = createModeMenu(host, {
    read: readMode,
    beside: bounds,
    onTouch: refresh,
  });

  function bounds(): DOMRect {
    return handle.element.getBoundingClientRect();
  }

  function readMode(): BarMode | null {
    return extensions.reduce<BarMode | null>((found, { mode }) => {
      return found ?? mode?.() ?? null;
    }, null);
  }

  function pressHandle(isTouch: boolean): void {
    const mode = readMode();

    if (mode) {
      mode.leave();
    } else {
      menu.toggle({ beside: bounds }, !isTouch);
    }
  }

  function showHandle(): void {
    const mode = readMode();

    const statuses = filter(
      map(extensions, ({ status }) => {
        return status?.() ?? null;
      }),
      (status) => status !== null,
    );

    const told = join(
      map(statuses, ({ text }) => text),
      ", ",
    );

    if (mode) {
      handle.show("busy", mode.title, { isHidden: isHandheld() });
    } else {
      handle.show(
        some(statuses, ({ isAlert }) => isAlert) ? "alert" : "resting",
        told ? `Protomatic: ${told}` : "Protomatic",
        {
          sign: find(statuses, ({ sign }) => sign !== undefined)?.sign,
          isDue: some(statuses, ({ isDue = false }) => isDue),
          isHidden: rest.isHidden(),
        },
      );
    }
  }

  function follow(): void {
    menu.refresh();
    modeMenu.refresh();
    outcome.place();
  }

  function refresh(): void {
    showHandle();
    modeMenu.show();
    follow();
  }

  function extend(extension: BarExtension): void {
    extensions.push(extension);
    refresh();
  }

  function takeKey(event: KeyboardEvent): boolean {
    if (readAltKey(event) === "Space") {
      if (!event.repeat) {
        menu.toggle({ under: readSight() ?? middleOf(readView()) }, true);
      }

      return true;
    }

    const code = readShortcut(event);

    if (code !== null && menu.hasShortcut(code)) {
      menu.close();
    }

    return false;
  }

  onKey(takeKey);

  root.append(
    build("style", {
      textContent: join([style, handle.style, outcome.style], ""),
    }),
    handle.element,
    outcome.element,
  );

  return {
    extend,
    refresh,
    refreshMode: modeMenu.refresh,
    close: menu.close,
    forgetOutcome: () => void outcome.tell(null),
    bounds,
    restActions: () => describeRest(rest),
  };
}
