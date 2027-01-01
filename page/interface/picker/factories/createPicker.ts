import { build } from "#page/interface/dom";
import { createSelection } from "#page/interface/picker/factories/createSelection.ts";
import { createWheel } from "#page/interface/picker/factories/createWheel.ts";
import { createPressReader } from "#page/interface/placing";
import { readShortcut, type LayerHost } from "#page/reading/host";
import type { Picker } from "#page/interface/picker/apis";
import type { PickerEvents } from "#page/interface/picker/types";
import type { Direction } from "#page/reading/elements";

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

const buttonKeys = new Set(["Enter", "Space", "Tab"]);

export function createPicker(
  layer: LayerHost,
  { onToggle, onSelect, onPick }: PickerEvents,
): Picker {
  const { root, onKey } = layer;

  const shield = build("div", { className: "shield", hidden: true });

  const selection = createSelection(layer, onSelect);

  const sourceOf = createPressReader(shield);

  function start(words = ""): void {
    if (root.activeElement instanceof HTMLElement) {
      root.activeElement.blur();
    }

    shield.hidden = false;
    selection.hold(words);
    onToggle(true);
  }

  function stop(): void {
    shield.hidden = true;
    selection.clear();
    onToggle(false);
  }

  function pick(at: MouseEvent | null = selection.pointer()): void {
    const element = selection.selected();

    if (!element) {
      return;
    }

    stop();
    onPick(element, at && { x: at.clientX, y: at.clientY });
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
      (onButton && buttonKeys.has(event.code))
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

  shield.addEventListener("mousedown", (event) => void event.preventDefault());

  shield.addEventListener("click", (event) => {
    if (sourceOf(event) === "touch") {
      if (selection.tap(event)) {
        pick(event);
      }

      return;
    }

    selection.rest(event);
    selection.point(event);
    pick(event);
  });

  onKey(takeKey);
  root.append(build("style", { textContent: style }), shield);

  return {
    selected: selection.selected,
    start,
    stop,
    move: selection.move,
    canMove: selection.canMove,
    pick: () => void pick(),
  };
}
