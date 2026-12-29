import { build } from "../../dom/index.ts";
import type { Direction } from "../../elements/index.ts";
import { readShortcut, type LayerHost } from "../../host/index.ts";
import type { Picker, PickerEvents } from "../apis/Picker.ts";
import { createSelection } from "./createSelection.ts";
import { createWheel } from "./createWheel.ts";

const style = `
.shield {
  position: fixed;
  inset: 0;
  cursor: crosshair;
  pointer-events: auto;
  touch-action: pan-x pan-y;
}
.shield[hidden] {
  display: none;
}
`;

const directions: Partial<Record<string, Direction>> = {
  ArrowUp: "out",
  ArrowDown: "in",
  ArrowLeft: "previous",
  ArrowRight: "next",
};

const buttonKeys = ["Enter", "Space", "Tab"];

export function createPicker(
  layer: LayerHost,
  { onToggle, onPick }: PickerEvents,
): Picker {
  const { root, onKey } = layer;

  const shield = build("div", { className: "shield", hidden: true });

  const selection = createSelection(layer);

  function start(): void {
    if (root.activeElement instanceof HTMLElement) {
      root.activeElement.blur();
    }

    shield.hidden = false;
    onToggle(true);
  }

  function stop(): void {
    shield.hidden = true;
    selection.clear();
    onToggle(false);
  }

  function pick(at: MouseEvent | null = selection.pointer()): void {
    const element = selection.selected();

    if (element) {
      stop();
      onPick(element, at && { x: at.clientX, y: at.clientY });
    }
  }

  function takeKey(event: KeyboardEvent): boolean {
    if (readShortcut(event) === "KeyC") {
      if (shield.hidden) {
        start();
      } else {
        stop();
      }

      return true;
    }

    const [target] = event.composedPath();

    const onButton = (
      target instanceof HTMLButtonElement && target.getRootNode() === root
    );

    if (
      shield.hidden ||
      event.ctrlKey ||
      event.metaKey ||
      (onButton && buttonKeys.includes(event.code))
    ) {
      return false;
    }

    const direction = directions[event.key];

    if (direction) {
      selection.move(direction);
    } else if (event.key === "Enter") {
      pick();
    } else if (event.key === "Escape") {
      stop();
    }

    return true;
  }

  shield.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "touch") {
      selection.follow(event);
    }
  });

  shield.addEventListener("wheel", createWheel(selection), { passive: false });

  document.addEventListener(
    "scroll",
    () => {
      if (!shield.hidden) {
        selection.followScroll();
      }
    },
    { capture: true },
  );

  shield.addEventListener("mousedown", (event) => event.preventDefault());

  shield.addEventListener("click", (event) => {
    const before = selection.selected();

    const isTouch = (
      event instanceof PointerEvent && event.pointerType === "touch"
    );

    if (!isTouch) {
      selection.rest(event);
    }

    selection.point(event);

    if (!isTouch || before === selection.selected()) {
      pick(event);
    }
  });

  onKey(takeKey);
  root.append(build("style", { textContent: style }), shield);

  return {
    selected: selection.selected,
    start,
    stop,
    move: selection.move,
    pick: () => pick(),
  };
}
