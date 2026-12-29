import { getOrSet } from "@auaust/toolkit/maplike";

import { createMovable } from "#page/interface/placing/factories/createMovable.ts";
import type { Movable, PageMovables } from "#page/interface/placing/apis";

export function createPageMovables(): PageMovables {
  const movables = new WeakMap<HTMLElement, Movable>();

  function refresh(): void {
    for (const box of document.querySelectorAll<HTMLElement>(
      "[data-protomatic-movable]",
    )) {
      const movable = getOrSet(movables, box, () => {
        return createMovable(box, {
          grip: () => {
            return (
              box.querySelector<HTMLElement>("[data-protomatic-grip]") ?? box
            );
          },
          name: `page:${box.dataset.protomaticMovable}`,
        });
      });

      movable.place();
    }
  }

  return { refresh };
}
