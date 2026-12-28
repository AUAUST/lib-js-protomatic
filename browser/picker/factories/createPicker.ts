import { build } from "../../dom/index.ts";
import {
  elementAt,
  elementBeside,
  type Direction,
} from "../../elements/index.ts";
import { createOutline } from "../../outline/index.ts";
import { readShortcut, type LayerHost } from "../../host/index.ts";
import { createNotchReader } from "./createNotchReader.ts";
import { isStepped } from "../utils/isStepped.ts";
import { scrollerAround } from "../utils/scrollerAround.ts";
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

export function createPicker(
  { element: host, root, onKey }: LayerHost,
  { onToggle, onPick }: PickerEvents,
): Picker {
  const shield = build("div", { className: "shield", hidden: true });

  const outline = createOutline(root);

  let selected: Element | null = null;

  let left: readonly Element[] = [];

  /**
   * The deepest element under the pointer, another one selected in its place
   * holding until it changes.
   */
  let pointed: Element | null = null;

  /**
   * Where a mouse or a pen last was.
   */
  let pointer: MouseEvent | null = null;

  /**
   * Whether the page last scrolled to show the element selected, rather
   * than by its author.
   */
  let isBrought = false;

  const readNotch = createNotchReader();

  /**
   * Whether the swipe under way selects, whatever `Alt` becomes before it ends.
   */
  let isSelecting = false;

  /**
   * What the swipe under way scrolls, `null` for the window, which scrolls by
   * itself, and `undefined` until it moves.
   */
  let scrolled: Element | null | undefined;

  function select(element: Element | null): void {
    selected = element;
    outline.show(element);
  }

  function point({ clientX, clientY }: MouseEvent): void {
    const element = elementAt(clientX, clientY, host);

    if (element !== pointed) {
      pointed = element;
      left = [];
      select(element);
    }
  }

  /**
   * Holds what the keys selected before the pointer first told where it rests.
   */
  function rest({ clientX, clientY }: MouseEvent): void {
    if (!pointer && selected) {
      pointed = elementAt(clientX, clientY, host);
    }
  }

  function follow(event: MouseEvent): void {
    pointer = event;
    isBrought = false;
    point(event);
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
    pointed = null;
    pointer = null;
    select(null);
    onToggle(false);
  }

  function pick(at: MouseEvent | null = pointer): void {
    const element = selected;

    if (element) {
      stop();
      onPick(element, at && { x: at.clientX, y: at.clientY });
    }
  }

  function step(direction: Direction): void {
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
    }
  }

  function move(direction: Direction): void {
    step(direction);
    isBrought = true;
    selected?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  /**
   * Scrolls by hand what the shield keeps the wheel from, the window aside.
   */
  function scroll(event: WheelEvent): void {
    const { cancelable, deltaX, deltaY } = event;

    const isFirst = scrolled === undefined && (deltaX !== 0 || deltaY !== 0);

    if (isFirst && pointed) {
      scrolled = scrollerAround(pointed, event);
    }

    if (!scrolled || !cancelable) {
      return;
    }

    event.preventDefault();

    if (isFirst || !isStepped(scrolled)) {
      scrolled.scrollBy({
        left: deltaX,
        top: deltaY,
        behavior: "instant",
      });

      point(event);
    }
  }

  function takeWheel(event: WheelEvent): void {
    if (event.ctrlKey) {
      return;
    }

    const { altKey, cancelable, deltaX, deltaY } = event;

    const { isNotch, isStart } = readNotch(event);

    rest(event);
    follow(event);

    if (isStart || isNotch) {
      isSelecting = altKey && cancelable;
      scrolled = undefined;
    }

    if (!isSelecting) {
      scroll(event);

      return;
    }

    event.preventDefault();

    if (isNotch && Math.abs(deltaY) > Math.abs(deltaX)) {
      step(deltaY < 0 ? "out" : "in");
    }
  }

  /**
   * Points at what a scroll brought under a pointer that did not move.
   */
  function followScroll(): void {
    if (shield.hidden || !pointer) {
      return;
    }

    if (isBrought) {
      pointed = elementAt(pointer.clientX, pointer.clientY, host);
    } else {
      point(pointer);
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
      follow(event);
    }
  });

  shield.addEventListener("wheel", takeWheel, { passive: false });
  document.addEventListener("scroll", followScroll, { capture: true });

  shield.addEventListener("mousedown", (event) => event.preventDefault());

  shield.addEventListener("click", (event) => {
    const before = selected;

    const isTouch = (
      event instanceof PointerEvent && event.pointerType === "touch"
    );

    if (!isTouch) {
      rest(event);
    }

    point(event);

    if (!isTouch || before === selected) {
      pick(event);
    }
  });

  onKey(takeKey);
  root.append(build("style", { textContent: style }), shield);

  return {
    selected: () => selected,
    start,
    stop,
    move,
    pick: () => pick(),
  };
}
