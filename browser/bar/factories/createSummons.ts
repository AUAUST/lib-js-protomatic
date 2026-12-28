import { readAltKey, type LayerHost } from "../../host/index.ts";
import { createMovable } from "../../placing/index.ts";
import type { Summons, SummonsOptions } from "../apis/Summons.ts";
import { createSightReader } from "./createSightReader.ts";

function readFocused(): Element | null {
  let focused = document.activeElement;

  while (focused?.shadowRoot?.activeElement) {
    focused = focused.shadowRoot.activeElement;
  }

  return focused;
}

export function createSummons(
  { root, onKey }: LayerHost,
  box: HTMLElement,
  { main, isShortcut }: SummonsOptions,
): Summons {
  const movable = createMovable(box, { grip: () => box, name: "bar" });

  const readSight = createSightReader();

  let stage: "resting" | "brought" | "leaving" = "resting";

  let before: Element | null = null;

  function bring(): void {
    const button = main();

    const sight = readSight();

    const bounds = box.getBoundingClientRect();

    const held = sight && button ? button.getBoundingClientRect() : bounds;

    const { x, y } = sight ?? { x: innerWidth / 2, y: innerHeight / 2 };

    stage = "brought";
    before = readFocused();
    box.classList.add("brought");

    movable.bring({
      x: x - (held.x + held.width / 2 - bounds.x),
      y: y - (held.y + held.height / 2 - bounds.y),
    });

    (button ?? box).focus({ preventScroll: true });
  }

  function leave(): void {
    if (stage === "resting") {
      return;
    }

    const focused = root.activeElement;

    stage = "resting";
    box.classList.remove("brought");
    movable.sendBack();

    if (focused instanceof HTMLElement && box.contains(focused)) {
      focused.blur();

      if (before instanceof HTMLElement || before instanceof SVGElement) {
        before.focus({ preventScroll: true });
      }
    }

    before = null;
  }

  function hold(): void {
    if (stage !== "resting") {
      stage = "brought";
      box.focus({ preventScroll: true });
    }
  }

  function release(): void {
    if (stage === "brought") {
      stage = "leaving";
    }
  }

  function takeKey(event: KeyboardEvent): boolean {
    const code = readAltKey(event);

    if (code === "Space") {
      if (!event.repeat) {
        if (stage === "resting") {
          bring();
        } else {
          leave();
        }
      }

      return true;
    }

    if (stage === "resting" || event.isComposing) {
      return false;
    }

    if (event.key === "Escape") {
      leave();

      return true;
    }

    if (code !== null && isShortcut(code)) {
      leave();
    }

    return false;
  }

  box.tabIndex = -1;
  onKey(takeKey);

  window.addEventListener(
    "pointerdown",
    (event) => {
      if (stage === "leaving" && !event.composedPath().includes(box)) {
        leave();
      }
    },
    { capture: true },
  );

  return {
    leave,
    hold,
    release,
  };
}
