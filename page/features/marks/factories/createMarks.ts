import { filter, find, join, map, some } from "@auaust/toolkit/array";
import { abs, max, min } from "@auaust/toolkit/math";

import { nameOf } from "#page/authoring/client";
import { describeAnswer } from "#page/authoring/comments";
import { build, buildButton } from "#page/interface/dom";
import { readView } from "#page/interface/placing";
import {
  boundsOf,
  isReachable,
  isShown,
  readModal,
} from "#page/reading/elements";
import type { Marks } from "#page/features/marks/apis";
import type { Mark, MarksEvents } from "#page/features/marks/types";

const size = 22;

const style = `
.mark {
  position: fixed;
  top: 0;
  left: 0;
  width: ${size}px;
  height: ${size}px;
  min-width: 0;
  min-height: 0;
  padding: 0;
  border: 2px solid #fff;
  border-radius: 50% 50% 50% 0;
  background: #b83505;
  color: #fff;
  font: 700 12px/18px system-ui, sans-serif;
  text-align: center;
  box-shadow: 0 1px 4px #0006;
  pointer-events: auto;
}
.mark::before {
  position: absolute;
  inset: -8px;
  content: "";
}
.mark[hidden] {
  display: none;
}
.mark[data-state="taken"] {
  background: #1d5fa8;
}
.mark[data-state="passed-on"] {
  background: #6a3fa0;
}
.mark[data-state="awaiting"] {
  background: #8a5a00;
}
.mark[data-state="done"] {
  border-color: #2c6e49;
  background: #fff;
  color: #2c6e49;
  box-shadow: none;
  opacity: 0.85;
}
.mark[data-state="done"]:is(:hover, :focus-visible) {
  opacity: 1;
}
.mark span {
  position: absolute;
  display: none;
  box-sizing: border-box;
  width: max-content;
  max-width: 240px;
  padding: 6px 8px;
  border-radius: 6px;
  background: #1c1c1c;
  color: #fff;
  box-shadow: 0 2px 8px #0006;
  font-weight: 500;
  line-height: 1.35;
  text-align: start;
  overflow-wrap: anywhere;
  pointer-events: none;
}
.mark:is(:hover, :focus-visible) {
  z-index: 1;
}
.mark:is(:hover, :focus-visible) span:not(:empty) {
  display: block;
}
`;

const signs = {
  "open": "",
  "taken": "…",
  "done": "✓",
  "passed-on": "→",
  "awaiting": "?",
} as const;

interface ShownMark extends Mark {
  button: HTMLButtonElement;
  /**
   * What tells its answer, beside it once pointed at.
   */
  told: HTMLElement;
}

interface Point {
  x: number;
  y: number;
}

function placeOf(
  element: Element,
  modal: Element | null,
  taken: readonly Point[],
): Point | null {
  const { left, right, top, bottom } = boundsOf(element);

  const view = readView();

  const isInView = (
    right > view.left &&
    left < view.right &&
    bottom > view.top &&
    top < view.bottom
  );

  if (!isInView || !isReachable(element, modal)) {
    return null;
  }

  const y = max(top - size / 2, view.top + 2);

  let x = min(right - size / 2, view.right - size - 2);

  while (
    some(taken, (point) => {
      return abs(point.x - x) < size && abs(point.y - y) < size;
    })
  ) {
    x -= size;
  }

  return { x, y };
}

/**
 * Keeps in view what is told beside a mark, towards the middle.
 */
function insetBeside({ x, y }: Point): string {
  const view = readView();

  const side = "calc(100% + 6px)";

  const [
    top,
    bottom,
  ] = y < view.top + view.height / 2 ? [side, "auto"] : ["auto", side];

  const [
    right,
    left,
  ] = x < view.left + view.width / 2 ? ["auto", "0"] : ["0", "auto"];

  return `${top} ${right} ${bottom} ${left}`;
}

function buildMark(open: () => void): Pick<ShownMark, "button" | "told"> {
  const button = buildButton("", open, { className: "mark" });

  const told = build("span");

  return { button, told };
}

function tellAnswer({ comment, answer, button, told }: ShownMark): void {
  const { state } = answer ?? { state: "open" as const };

  const text = describeAnswer(answer);

  if (told.textContent === text && button.dataset.state === state) {
    return;
  }

  told.textContent = text;
  button.dataset.state = state;

  button.ariaLabel = `Comment on ${nameOf(comment)}${text === "" ? "" : `, ${text}`}`;

  button.replaceChildren(signs[state], told);
}

export function createMarks(
  root: ShadowRoot,
  { onOpen, onChange }: MarksEvents,
): Marks {
  const box = build("div");

  let shown: readonly ShownMark[] = [];

  let frame = 0;

  let showing = "";

  function follow(): void {
    const taken: Point[] = [];

    const modal = readModal();

    for (const { element, button, told } of shown) {
      const place = placeOf(element, modal, taken);

      button.hidden = place === null;

      if (!place) {
        continue;
      }

      taken.push(place);
      told.style.inset = insetBeside(place);
      button.style.translate = `${place.x}px ${place.y}px`;
    }

    const now = join(
      map(
        filter(shown, ({ element }) => {
          return isShown(element);
        }),
        ({ comment }) => {
          return comment.id;
        },
      ),
      " ",
    );

    if (now !== showing) {
      showing = now;
      queueMicrotask(onChange);
    }

    if (shown.length > 0) {
      frame = requestAnimationFrame(follow);
    }
  }

  function show(marks: readonly Mark[]): void {
    shown = map(marks, (mark) => {
      const { id } = mark.comment;

      const { button, told } = (
        find(shown, ({ comment }) => comment.id === id) ??
        buildMark(() => void onOpen(id))
      );

      return {
        ...mark,
        button,
        told,
      };
    });

    for (const mark of shown) {
      tellAnswer(mark);
    }

    const buttons = map(shown, ({ button }) => button);

    if (
      buttons.length !== box.children.length ||
      some(buttons, (button, index) => box.children[index] !== button)
    ) {
      box.replaceChildren(...buttons);
    }

    cancelAnimationFrame(frame);
    follow();
  }

  root.append(build("style", { textContent: style }), box);

  return { show };
}
