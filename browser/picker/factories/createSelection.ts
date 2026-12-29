import {
  elementAt,
  elementBeside,
  type Direction,
} from "../../elements/index.ts";
import type { LayerHost } from "../../host/index.ts";
import { createOutline } from "../../outline/index.ts";
import type { Selection } from "../apis/Selection.ts";

export function createSelection({ element: host, root }: LayerHost): Selection {
  const outline = createOutline(root);

  let selected: Element | null = null;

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

  return {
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
    step,
    move(direction) {
      step(direction);
      isBrought = true;
      selected?.scrollIntoView({ block: "nearest", inline: "nearest" });
    },
    clear() {
      left = [];
      pointed = null;
      pointer = null;
      select(null);
    },
  };
}
