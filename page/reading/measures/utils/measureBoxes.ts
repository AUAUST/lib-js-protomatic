import { flatMap } from "@auaust/toolkit/array";
import { round as toolkitRound } from "@auaust/toolkit/math";

import { childrenOf } from "#page/reading/elements";
import { hostName } from "#page/reading/host";
import { labelOf } from "#page/reading/measures/utils/labelOf.ts";
import type { PlacedBox } from "#exchange";

const most = 4000;

interface Holder {
  key: string;
  comment: string | null;
  /**
   * Where its content starts in the window.
   */
  x: number;
  y: number;
}

function round(value: number): number {
  return toolkitRound(value * 10) / 10;
}

/**
 * How far content goes past a box, none where it scrolls: one pixel is rounding.
 */
function readOver(element: Element): PlacedBox["over"] {
  const { overflowX, overflowY, display } = getComputedStyle(element);

  function past(content: number, box: number, overflow: string): number {
    const isMeant = overflow === "auto" || overflow === "scroll";

    return isMeant || display === "inline" || content - box <= 1
      ? 0
      : content - box;
  }

  return {
    x: past(element.scrollWidth, element.clientWidth, overflowX),
    y: past(element.scrollHeight, element.clientHeight, overflowY),
  };
}

function isMoving(element: Element, moving: ReadonlySet<Element>): boolean {
  return moving.has(element);
}

function movingElements(): ReadonlySet<Element> {
  return new Set(
    flatMap(document.getAnimations(), ({ effect }) => {
      const isEndless = effect?.getComputedTiming().endTime === Infinity;

      return isEndless && effect instanceof KeyframeEffect && effect.target
        ? [effect.target]
        : [];
    }),
  );
}

/**
 * The boxes of the page, endless animations aside, `comments` telling the id of
 * each commented element.
 */
export function measureBoxes(
  comments: ReadonlyMap<Element, string>,
): readonly PlacedBox[] {
  const boxes: PlacedBox[] = [];

  const moving = movingElements();

  function visit(element: Element, holder: Holder): void {
    const counts = new Map<string, number>();

    for (const child of childrenOf(element)) {
      const tag = child.localName;

      const count = counts.get(tag) ?? 0;

      counts.set(tag, count + 1);

      if (
        boxes.length === most ||
        tag === hostName ||
        isMoving(child, moving) ||
        !(
          child.checkVisibility() ||
          getComputedStyle(child).display === "contents"
        )
      ) {
        continue;
      }

      const key = `${holder.key}>${tag}${count}`;

      const comment = comments.get(child) ?? holder.comment;

      if (child.getClientRects().length === 0) {
        visit(child, {
          ...holder,
          key,
          comment,
        });

        continue;
      }

      const { x, y, width, height } = child.getBoundingClientRect();

      boxes.push({
        key,
        label: labelOf(child),
        comment,
        x: round(x - holder.x),
        y: round(y - holder.y),
        width: round(width),
        height: round(height),
        over: readOver(child),
      });

      if (!(child instanceof SVGElement)) {
        visit(child, {
          key,
          comment,
          x: x - child.scrollLeft,
          y: y - child.scrollTop,
        });
      }
    }
  }

  visit(document.documentElement, {
    key: "html",
    comment: null,
    x: -scrollX,
    y: -scrollY,
  });

  return boxes;
}
