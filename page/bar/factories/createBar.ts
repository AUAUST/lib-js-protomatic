import { filter, join, map, some } from "@auaust/toolkit/array";

import { createActionMenu } from "#page/bar/factories/createActionMenu.ts";
import { createHandle } from "#page/bar/factories/createHandle.ts";
import { createModeMenu } from "#page/bar/factories/createModeMenu.ts";
import { createOutcomePanel } from "#page/bar/factories/createOutcomePanel.ts";
import { createSightReader } from "#page/bar/factories/createSightReader.ts";
import { build } from "#page/dom";
import { readAltKey, type LayerHost } from "#page/host";
import { readView, type Point, type Size } from "#page/placing";
import type { Bar } from "#page/bar/apis";
import type { BarExtension } from "#page/bar/ports";
import type { BarMode } from "#page/bar/types";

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

function middleOf({ width, height }: Size): Point {
  return { x: width / 2, y: height / 2 };
}

export function createBar(host: LayerHost): Bar {
  const { root, onKey } = host;

  const extensions: BarExtension[] = [];

  const readSight = createSightReader();

  const handle = createHandle({ onPress: pressHandle, onDrag: follow });

  const outcome = createOutcomePanel(() => menu.bounds());

  const menu = createActionMenu(host, {
    extensions,
    around: [handle.element, outcome.element],
    beside: bounds,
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

  function pressHandle(): void {
    const mode = readMode();

    if (mode) {
      mode.leave();
    } else {
      menu.toggle({ beside: bounds });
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
      handle.show("busy", mode.title);
    } else {
      handle.show(
        some(statuses, ({ isAlert }) => isAlert) ? "alert" : "resting",
        told ? `Protomatic: ${told}` : "Protomatic",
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
    const code = readAltKey(event);

    if (code === "Space") {
      if (!event.repeat) {
        menu.toggle({ under: readSight() ?? middleOf(readView()) });
      }

      return true;
    }

    if (code !== null && menu.hasShortcut(code)) {
      menu.close();
    }

    return false;
  }

  onKey(takeKey);
  window.addEventListener("resize", follow);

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
    forgetOutcome: () => void outcome.tell(null),
    bounds,
  };
}
