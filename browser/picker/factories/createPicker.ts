import { build } from "../../dom/index.ts";
import {
  elementAt,
  elementBeside,
  type Direction,
} from "../../elements/index.ts";
import { createOutline } from "../../outline/index.ts";
import type { LayerHost } from "../../host/index.ts";
import type { Picker, PickerEvents } from "../apis/Picker.ts";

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

function isShortcut(event: KeyboardEvent): boolean {
  return (
    event.code === "KeyC" &&
    event.altKey &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.shiftKey
  );
}

export function createPicker(
  { element: host, root, onKey }: LayerHost,
  { onToggle, onPick }: PickerEvents,
): Picker {
  const shield = build("div", { className: "shield", hidden: true });

  const outline = createOutline(root);

  let selected: Element | null = null;

  let left: readonly Element[] = [];

  function select(element: Element | null): void {
    selected = element;
    outline.show(element);
  }

  function point({ clientX, clientY }: MouseEvent): void {
    const element = elementAt(clientX, clientY, host);

    if (element !== selected) {
      left = [];
      select(element);
    }
  }

  function start(): void {
    if (root.activeElement instanceof HTMLElement) {
      root.activeElement.blur();
    }

    shield.hidden = false;
    onToggle(true);
  }

  function stop(): void {
    shield.hidden = true;
    left = [];
    select(null);
    onToggle(false);
  }

  function pick(): void {
    const element = selected;

    if (element) {
      stop();
      onPick(element);
    }
  }

  function move(direction: Direction): void {
    const from = selected ?? document.body;

    const inner = left.at(-1);

    if (direction === "in" && inner?.isConnected) {
      left = left.slice(0, -1);
      select(inner);

      return;
    }

    const element = elementBeside(from, direction, host);

    if (element) {
      left = direction === "out" ? [...left, from] : [];
      select(element);
      element.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }

  function takeKey(event: KeyboardEvent): boolean {
    if (isShortcut(event)) {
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
      move(direction);
    } else if (event.key === "Enter") {
      pick();
    } else if (event.key === "Escape") {
      stop();
    }

    return true;
  }

  shield.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "touch") {
      point(event);
    }
  });

  shield.addEventListener("mousedown", (event) => event.preventDefault());

  shield.addEventListener("click", (event) => {
    const before = selected;

    point(event);

    const isTouch = (
      event instanceof PointerEvent && event.pointerType === "touch"
    );

    if (!isTouch || before === selected) {
      pick();
    }
  });

  onKey(takeKey);
  root.append(build("style", { textContent: style }), shield);

  return {
    start,
    stop,
    move,
    pick,
  };
}
