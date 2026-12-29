import { filter, find, join, map, some } from "@auaust/toolkit/array";
import { abs, max, min } from "@auaust/toolkit/math";

import { nameOf } from "#page/authoring/client";
import { build, buildButton } from "#page/interface/dom";
import { readView } from "#page/interface/placing";
import { boundsOf, isReachable, isShown } from "#page/reading/elements";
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
`;

interface Point {
  x: number;
  y: number;
}

function placeOf(element: Element, taken: readonly Point[]): Point | null {
  const { left, right, top, bottom } = boundsOf(element);

  const view = readView();

  const isInView = (
    right > 0 && left < view.width && bottom > 0 && top < view.height
  );

  if (!isInView || !isReachable(element)) {
    return null;
  }

  const y = max(top - size / 2, 2);

  let x = min(right - size / 2, view.width - size - 2);

  while (
    some(taken, (point) => {
      return abs(point.x - x) < size && abs(point.y - y) < size;
    })
  ) {
    x -= size;
  }

  return { x, y };
}

export function createMarks(
  root: ShadowRoot,
  { onOpen, onChange }: MarksEvents,
): Marks {
  const box = build("div");

  let shown: readonly (Mark & { button: HTMLButtonElement })[] = [];

  let frame = 0;

  let showing = "";

  function follow(): void {
    const taken: Point[] = [];

    for (const { element, button } of shown) {
      const place = placeOf(element, taken);

      button.hidden = place === null;

      if (!place) {
        continue;
      }

      taken.push(place);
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
    shown = map(marks, ({ comment, element }) => {
      const kept = find(shown, (mark) => mark.comment.id === comment.id);

      return {
        comment,
        element,
        button: (
          kept?.button ??
          buildButton("", () => void onOpen(comment.id), {
            className: "mark",
            ariaLabel: `Comment on ${nameOf(comment)}`,
          })
        ),
      };
    });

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
