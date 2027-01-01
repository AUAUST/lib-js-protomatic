import { includes, last } from "@auaust/toolkit/array";

import { createOutline, createReach } from "#page/interface/outline";
import { isHandheld } from "#page/interface/placing";
import {
  ancestorsOf,
  elementAt,
  elementBeside,
  neighboursOf,
  type Direction,
} from "#page/reading/elements";
import type { Selection } from "#page/interface/picker/apis";
import type { LayerHost } from "#page/reading/host";

export function createSelection(
  { element: host, root }: LayerHost,
  onSelect: () => void,
): Selection {
  const reach = createReach(root);

  const outline = createOutline(root);

  let selected: Element | null = null;

  let held = "";

  /**
   * Those stepped out of, the way back inward.
   */
  let left: readonly Element[] = [];

  let pointed: Element | null = null;

  let pointer: MouseEvent | null = null;

  /**
   * Whether the page last scrolled to show the element selected, rather
   * than by its author.
   */
  let isBrought = false;

  /**
   * The mouse, which comes across many, has no frame flicker around each.
   */
  function select(element: Element | null, isByArrow = false): void {
    selected = element;
    outline.show(element, held);

    reach.show(
      element && (isByArrow || isHandheld()) ? neighboursOf(element, host) : [],
    );

    onSelect();
  }

  /**
   * Where a step leads, inward to the element just left first.
   */
  function beside(from: Element, direction: Direction): Element | null {
    const inner = direction === "in" ? last(left) : undefined;

    return inner?.isConnected ? inner : elementBeside(from, direction, host);
  }

  function point({ clientX, clientY }: MouseEvent): void {
    const element = elementAt(clientX, clientY, host);

    if (element === pointed) {
      return;
    }

    pointed = element;
    left = [];
    select(element);
  }

  function step(direction: Direction, isByArrow = false): void {
    const from = selected ?? document.body;

    const element = beside(from, direction);

    if (!element) {
      return;
    }

    if (direction === "out") {
      left = [...left, from];
    } else {
      left = element === last(left) ? left.slice(0, -1) : [];
    }

    select(element, isByArrow);
  }

  return {
    hold(words) {
      held = words;
    },
    selected: () => selected,
    pointed: () => pointed,
    pointer: () => pointer,
    point,
    rest({ clientX, clientY }) {
      if (!pointer && selected) {
        pointed = elementAt(clientX, clientY, host);
      }
    },
    follow(event) {
      pointer = event;
      isBrought = false;
      point(event);
    },
    followScroll() {
      if (pointer && isBrought) {
        pointed = elementAt(pointer.clientX, pointer.clientY, host);
      } else if (pointer) {
        point(pointer);
      }
    },
    tap({ clientX, clientY }) {
      const element = elementAt(clientX, clientY, host);

      const isSame = (
        element !== null &&
        selected !== null &&
        (element === selected ||
          (element === pointed && includes(ancestorsOf(element), selected)))
      );

      pointed = element;

      if (!isSame) {
        left = [];
        select(element);
      }

      return isSame;
    },
    step: (direction) => void step(direction),
    canMove: (direction) => {
      return selected !== null && beside(selected, direction) !== null;
    },
    move(direction) {
      step(direction, true);
      isBrought = true;
      selected?.scrollIntoView({ block: "nearest", inline: "nearest" });
    },
    clear() {
      held = "";
      left = [];
      pointed = null;
      pointer = null;
      select(null);
    },
  };
}
