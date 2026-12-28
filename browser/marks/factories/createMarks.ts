import { build, buildButton } from "../../dom/index.ts";
import { nameOf } from "../../client/index.ts";
import { boundsOf, isReachable, isShown } from "../../elements/index.ts";
import { readView } from "../../placing/index.ts";
import type { Mark, Marks, MarksEvents } from "../apis/Marks.ts";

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

  const y = Math.max(top - size / 2, 2);

  let x = Math.min(right - size / 2, view.width - size - 2);

  while (
    taken.some((point) => {
      return Math.abs(point.x - x) < size && Math.abs(point.y - y) < size;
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

      if (place) {
        taken.push(place);
        button.style.translate = `${place.x}px ${place.y}px`;
      }
    }

    const now = shown
      .filter(({ element }) => isShown(element))
      .map(({ comment }) => comment.id)
      .join(" ");

    if (now !== showing) {
      showing = now;
      queueMicrotask(onChange);
    }

    if (shown.length > 0) {
      frame = requestAnimationFrame(follow);
    }
  }

  function show(marks: readonly Mark[]): void {
    shown = marks.map(({ comment, element }) => {
      const kept = shown.find((mark) => mark.comment.id === comment.id);

      return {
        comment,
        element,
        button: (
          kept?.button ??
          buildButton("", () => onOpen(comment.id), {
            className: "mark",
            ariaLabel: `Comment on ${nameOf(comment)}`,
          })
        ),
      };
    });

    const buttons = shown.map(({ button }) => button);

    if (
      buttons.length !== box.children.length ||
      buttons.some((button, index) => box.children[index] !== button)
    ) {
      box.replaceChildren(...buttons);
    }

    cancelAnimationFrame(frame);
    follow();
  }

  root.append(build("style", { textContent: style }), box);

  return { show };
}
