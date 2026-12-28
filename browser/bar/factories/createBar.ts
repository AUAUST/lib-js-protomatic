import { build } from "../../dom/index.ts";
import { readAltKey, type LayerHost } from "../../host/index.ts";
import { createMenu, type MenuEntry } from "../../menus/index.ts";
import {
  keepInView,
  placeBeside,
  readView,
  type Point,
  type Size,
} from "../../placing/index.ts";
import type { Bar } from "../apis/Bar.ts";
import type { BarExtension } from "../ports/BarExtension.ts";
import type { BarAction } from "../types/BarAction.ts";
import type { BarMode } from "../types/BarMode.ts";
import type { BarOutcome } from "../types/BarOutcome.ts";
import { createHandle } from "./createHandle.ts";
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
.outcome {
  position: fixed;
  z-index: 3;
  box-sizing: border-box;
  width: max-content;
  max-width: min(320px, 100% - 16px);
  margin: 0;
  padding: 7px 11px;
  border-radius: 8px;
  background: light-dark(#fbdcd2, #5e2410);
  box-shadow: 0 6px 24px #0003;
  color: light-dark(#222, #eee);
  font: 500 13px/1.3 system-ui, sans-serif;
  pointer-events: auto;
}
.outcome.good {
  background: light-dark(#d9f0dc, #1d4726);
}
.outcome[hidden] {
  display: none;
}
`;

const gap = 8;

function middleOf({ width, height }: Size): Point {
  return { x: width / 2, y: height / 2 };
}

export function createBar(host: LayerHost): Bar {
  const { root, onKey } = host;

  const extensions: BarExtension[] = [];

  const readSight = createSightReader();

  const touch = matchMedia("(any-pointer: coarse)");

  const outcome = build("p", {
    className: "outcome",
    role: "status",
    hidden: true,
  });

  const handle = createHandle({ onPress: pressHandle, onDrag: follow });

  let isRunning = false;

  const menu = createMenu(host, {
    around: [handle.element, outcome],
    isHeld: () => isRunning,
    onMove: placeOutcome,
    onClose: () => tell(null),
  });

  const modeMenu = createMenu(host, { isLasting: true });

  function bounds(): DOMRect {
    return handle.element.getBoundingClientRect();
  }

  /**
   * Puts the outcome beside the menus, away from all they cover.
   */
  function placeOutcome(): void {
    const menus = menu.bounds();

    const [row] = menus;

    if (!row || outcome.hidden) {
      return;
    }

    const top = Math.min(...menus.map((box) => box.top));

    const right = Math.max(...menus.map((box) => box.right));

    const bottom = Math.max(...menus.map((box) => box.bottom));

    const covered = new DOMRect(row.left, top, right - row.left, bottom - top);

    const size = outcome.getBoundingClientRect();

    const above = top - size.height - gap;

    const { x, y } = above < gap
      ? placeBeside(covered, size)
      : keepInView({ x: row.left, y: above }, size);

    outcome.style.left = `${x}px`;
    outcome.style.top = `${y}px`;
  }

  function tell(told: BarOutcome | null): void {
    outcome.textContent = told?.text ?? null;
    outcome.classList.toggle("good", told?.isGood ?? false);
    outcome.hidden = told === null;
    placeOutcome();
  }

  async function press({ run }: BarAction): Promise<void> {
    const ending = run?.();

    if (!ending) {
      menu.close();

      return;
    }

    isRunning = true;
    tell(null);

    const told = await ending;

    isRunning = false;

    if (!menu.isOpen()) {
      openBesideHandle(false);
    }

    tell(told);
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

  function openBesideHandle(isFocused = true): void {
    menu.open(listEntries, { beside: bounds }, isFocused);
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
    } else if (menu.isOpen()) {
      menu.close();
    } else {
      openBesideHandle();
    }
  }

  function listModeEntries(): readonly MenuEntry[] {
    const mode = readMode();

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

  function showMode(mode: BarMode | null): void {
    if (!mode || !touch.matches) {
      modeMenu.close();
    } else if (!modeMenu.isOpen()) {
      modeMenu.open(listModeEntries, { beside: bounds });
    }
  }

  function showHandle(mode: BarMode | null): void {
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
    placeOutcome();
  }

  function refresh(): void {
    const mode = readMode();

    showHandle(mode);
    showMode(mode);
    follow();
  }

  function extend(extension: BarExtension): void {
    extensions.push(extension);
    refresh();
  }

  function takeKey(event: KeyboardEvent): boolean {
    const code = readAltKey(event);

    if (code === "Space") {
      if (event.repeat) {
        return true;
      }

      if (menu.isOpen()) {
        menu.close();
      } else {
        menu.open(listEntries, {
          under: readSight() ?? middleOf(readView()),
        });
      }

      return true;
    }

    const isShortcut = [...offered(true), ...offered(false)].some(
      ({ shortcut }) => shortcut !== undefined && code === `Key${shortcut}`,
    );

    if (isShortcut) {
      menu.close();
    }

    return false;
  }

  onKey(takeKey);
  touch.addEventListener("change", refresh);
  window.addEventListener("resize", follow);

  root.append(
    build("style", { textContent: [style, handle.style].join("") }),
    handle.element,
    outcome,
  );

  return {
    extend,
    refresh,
    forgetOutcome: () => tell(null),
    bounds,
  };
}
