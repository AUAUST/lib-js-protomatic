import { createOutline } from "#page/interface/outline";
import {
  createMovable,
  keepInView,
  placeBeside,
  readView,
  type Point,
} from "#page/interface/placing";
import { boundsOf } from "#page/reading/elements";
import type { Placement } from "#page/authoring/editor/apis";
import type { PlacementOptions } from "#page/authoring/editor/types";

/**
 * The height the fields may take as they are written in.
 */
const reserve = 160;

/**
 * What stays clear above and below the panel, together.
 */
const margins = 16;

export function createPlacement(
  root: ShadowRoot,
  box: HTMLElement,
  { grip, elementOf, onDrag }: PlacementOptions,
): Placement {
  const outline = createOutline(root);

  const movable = createMovable(box, {
    grip: () => grip,
    name: null,
    onDrag,
  });

  let followed: string | null = null;

  let offset: Point | null = null;

  /**
   * Where the panel goes, before it is kept in view.
   */
  let chosen: Point = { x: 0, y: 0 };

  let frame = 0;

  /**
   * Keeps the panel within what the keyboard leaves of the view, what is written
   * in it still showing.
   */
  function fit(): void {
    const height = `${readView().height - margins}px`;

    if (height === box.style.maxHeight) {
      return;
    }

    box.style.maxHeight = height;

    const focused = root.activeElement;

    if (focused && box.contains(focused)) {
      focused.scrollIntoView({ block: "nearest" });
    }
  }

  function put(place: Point): void {
    chosen = place;

    const { x, y } = keepInView(place, {
      width: box.offsetWidth,
      height: box.offsetHeight,
    });

    box.style.left = `${x}px`;
    box.style.top = `${y}px`;
  }

  // @debt an answer shown while its author aims at a button under it moves that button down by its height: the press falls beside it, unless the panel grew upwards, over the element it is beside
  /**
   * Chooses the side once, so that nothing moves under the pointer as
   * the box grows.
   */
  function settle(element: Element | null): void {
    const bounds = element && boundsOf(element);

    const place = placeBeside(
      bounds,
      { width: box.offsetWidth, height: box.offsetHeight },
      reserve,
    );

    offset = bounds && { x: place.x - bounds.left, y: place.y - bounds.top };
    put(place);
  }

  function keepBeside(): void {
    if (followed === null) {
      return;
    }

    fit();

    const element = elementOf(followed);

    if (element && offset) {
      const { left, top } = boundsOf(element);

      chosen = { x: left + offset.x, y: top + offset.y };
    }

    if (!movable.moved()) {
      put(chosen);
    }

    outline.show(element);
    frame = requestAnimationFrame(keepBeside);
  }

  return {
    follow(id, stood) {
      followed = id;
      movable.move(null);
      fit();
      settle(elementOf(id));
      offset = stood?.offset ?? offset;
      keepBeside();
      movable.move(stood?.moved ?? null);
    },
    read: () => {
      return { moved: movable.moved(), offset };
    },
    leave() {
      followed = null;
      cancelAnimationFrame(frame);
      outline.show(null);
    },
  };
}
