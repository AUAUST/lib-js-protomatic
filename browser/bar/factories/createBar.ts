import { build } from "../../dom/index.ts";
import { readAltKey, type LayerHost } from "../../host/index.ts";
import { readView, type Point, type Size } from "../../placing/index.ts";
import type { Bar } from "../apis/Bar.ts";
import type { BarExtension } from "../ports/BarExtension.ts";
import type { BarMode } from "../types/BarMode.ts";
import { createActionMenu } from "./createActionMenu.ts";
import { createHandle } from "./createHandle.ts";
import { createModeMenu } from "./createModeMenu.ts";
import { createOutcomePanel } from "./createOutcomePanel.ts";
import { createSightReader } from "./createSightReader.ts";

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
    return extensions.reduce<BarMode | null>(
      (found, { mode }) => found ?? mode?.() ?? null,
      null,
    );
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

    const statuses = extensions
      .map(({ status }) => status?.() ?? null)
      .filter((status) => status !== null);

    const told = statuses.map(({ text }) => text).join(", ");

    if (mode) {
      handle.show("busy", mode.title);
    } else {
      handle.show(
        statuses.some(({ isAlert }) => isAlert) ? "alert" : "resting",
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
      textContent: [style, handle.style, outcome.style].join(""),
    }),
    handle.element,
    outcome.element,
  );

  return {
    extend,
    refresh,
    forgetOutcome: () => outcome.tell(null),
    bounds,
  };
}
