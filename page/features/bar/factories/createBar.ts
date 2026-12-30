import { join } from "@auaust/toolkit/array";

import { createActionMenu } from "#page/features/bar/factories/createActionMenu.ts";
import { createHandle } from "#page/features/bar/factories/createHandle.ts";
import { createModeMenu } from "#page/features/bar/factories/createModeMenu.ts";
import { createOutcomePanel } from "#page/features/bar/factories/createOutcomePanel.ts";
import { createSightReader } from "#page/features/bar/factories/createSightReader.ts";
import { mergeStatuses } from "#page/features/bar/utils/mergeStatuses.ts";
import { readMode } from "#page/features/bar/utils/readMode.ts";
import { build } from "#page/interface/dom";
import { followView, readView, type Point } from "#page/interface/placing";
import { readAltKey, readShortcut, type LayerHost } from "#page/reading/host";
import type { Bar } from "#page/features/bar/apis";
import type { BarExtension } from "#page/features/bar/ports";
import type { BarOptions } from "#page/features/bar/types";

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

export function createBar(
  host: LayerHost,
  { isKeptOpen = false }: BarOptions = {},
): Bar {
  const { root, onKey } = host;

  const extensions: BarExtension[] = [];

  let isHidden = false;

  const readSight = createSightReader();

  const handle = createHandle({
    isAtStart: isKeptOpen,
    onPress: pressHandle,
    onDrag: follow,
  });

  const outcome = createOutcomePanel(() => menu.bounds());

  const menu = createActionMenu(host, {
    extensions,
    isKeptOpen,
    isHidden: () => isHidden,
    around: [handle.element, outcome.element],
    beside: bounds,
    onMove: outcome.place,
    onTell: outcome.tell,
  });

  const modeMenu = createModeMenu(host, {
    read: () => {
      return isHidden || isKeptOpen ? null : readMode(extensions);
    },
    beside: bounds,
    onTouch: refresh,
  });

  function bounds(): DOMRect {
    return handle.element.getBoundingClientRect();
  }

  function pressHandle(isTouch: boolean): void {
    const mode = readMode(extensions);

    if (mode) {
      mode.leave();
    } else {
      menu.toggle({ beside: bounds }, !isTouch);
    }
  }

  function showHandle(): void {
    const mode = readMode(extensions);

    const status = mergeStatuses(extensions);

    if (mode) {
      handle.show("busy", mode.title);
    } else {
      handle.show(
        status?.isAlert ? "alert" : "resting",
        status ? `Protomatic: ${status.text}` : "Protomatic",
        status?.sign,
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
      if (!event.repeat && !isHidden) {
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

  function hide(hidden: boolean): void {
    isHidden = hidden;
    handle.element.style.visibility = hidden ? "hidden" : "";

    if (hidden) {
      menu.close();
      outcome.tell(null);
    }

    modeMenu.show();
  }

  onKey(takeKey);
  followView(follow);

  root.append(
    build("style", {
      textContent: join([style, handle.style, outcome.style], ""),
    }),
    handle.element,
    outcome.element,
  );

  if (isKeptOpen) {
    menu.toggle({ beside: bounds }, false);
  }

  return {
    extend,
    refresh,
    close: menu.close,
    forgetOutcome: () => void outcome.tell(null),
    bounds,
    hide,
  };
}
