import { filter, map } from "@auaust/toolkit/array";

import { findElement } from "#page/reading/elements";
import type { PageComment } from "#page/authoring/client";
import type { Tracker } from "#page/authoring/tracking/apis";

export function createTracker(): Tracker {
  const elements = new Map<string, Element>();

  let here: readonly PageComment[] = [];

  function elementOf(id: string): Element | null {
    return elements.get(id) ?? null;
  }

  function commentsOn(element: Element): readonly PageComment[] {
    return filter(here, ({ id }) => elements.get(id) === element);
  }

  function refresh(comments: readonly PageComment[]): void {
    here = filter(comments, ({ page }) => page === location.pathname);

    const found = map(here, ({ id, element }) => {
      return [id, element && findElement(element, elements.get(id))] as const;
    });

    elements.clear();

    for (const [id, element] of found) {
      if (element) {
        elements.set(id, element);
      }
    }
  }

  return {
    elementOf,
    commentsOn,
    place: (id, element) => void elements.set(id, element),
    refresh,
  };
}
