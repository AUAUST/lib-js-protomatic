import { filter, map } from "@auaust/toolkit/array";
import { max, min } from "@auaust/toolkit/math";

import { build } from "#page/interface/dom";
import { boundsOf } from "#page/reading/elements";
import type { Reach } from "#page/interface/outline/apis";

const style = `
.reach[hidden] {
  display: none;
}
.reach div {
  position: fixed;
  top: 0;
  left: 0;
  box-sizing: border-box;
  border: 1px solid #fff9;
  border-radius: 3px;
  box-shadow: 0 0 0 1px #0005;
}
.reach .frame {
  border: 2px dashed #fffc;
  border-radius: 6px;
  background: #ffffff0d;
}
`;

/**
 * What keeps the frame off the outline of the elements in it.
 */
const room = 5;

function put(
  box: HTMLElement,
  { left, top, width, height }: DOMRect,
  around = 0,
): void {
  box.style.translate = `${left - around}px ${top - around}px`;
  box.style.width = `${width + 2 * around}px`;
  box.style.height = `${height + 2 * around}px`;
}

function unite(boxes: readonly DOMRect[]): DOMRect {
  const left = min(...map(boxes, (box) => box.left));

  const top = min(...map(boxes, (box) => box.top));

  return new DOMRect(
    left,
    top,
    max(...map(boxes, (box) => box.right)) - left,
    max(...map(boxes, (box) => box.bottom)) - top,
  );
}

export function createReach(root: ShadowRoot): Reach {
  const frame = build("div", { className: "frame" });

  const holder = build("div", { className: "reach", hidden: true });

  let shown: readonly { element: Element; box: HTMLElement }[] = [];

  let next = 0;

  function follow(): void {
    const places = map(shown, ({ element, box }) => {
      return { box, bounds: boundsOf(element) };
    });

    const standing = filter(places, ({ bounds: { width, height } }) => {
      return width > 0 || height > 0;
    });

    holder.hidden = standing.length < 2;

    if (!holder.hidden) {
      put(frame, unite(map(standing, ({ bounds }) => bounds)), room);
    }

    for (const { box, bounds } of places) {
      put(box, bounds);
      box.hidden = bounds.width === 0 && bounds.height === 0;
    }

    next = requestAnimationFrame(follow);
  }

  root.append(build("style", { textContent: style }), holder);

  return {
    show(elements) {
      cancelAnimationFrame(next);

      shown = map(elements.length > 1 ? elements : [], (element) => {
        return { element, box: build("div") };
      });

      holder.replaceChildren(frame, ...map(shown, ({ box }) => box));
      holder.hidden = true;

      if (shown.length > 0) {
        follow();
      }
    },
  };
}
