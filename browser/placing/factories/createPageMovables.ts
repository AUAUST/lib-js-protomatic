import type { Movable } from "../apis/Movable.ts";
import type { PageMovables } from "../apis/PageMovables.ts";
import { createMovable } from "./createMovable.ts";

export function createPageMovables(): PageMovables {
  const movables = new WeakMap<HTMLElement, Movable>();

  function refresh(): void {
    for (const box of document.querySelectorAll<HTMLElement>(
      "[data-protomatic-movable]",
    )) {
      const movable = (
        movables.get(box) ??
        createMovable(box, {
          grip: () =>
            box.querySelector<HTMLElement>("[data-protomatic-grip]") ?? box,
          name: `page:${box.dataset.protomaticMovable}`,
        })
      );

      movables.set(box, movable);
      movable.place();
    }
  }

  return { refresh };
}
