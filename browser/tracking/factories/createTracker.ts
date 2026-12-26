import type { PageComment } from "../../client/index.ts";
import { findElement } from "../../elements/index.ts";
import type { Tracker } from "../apis/Tracker.ts";

export function createTracker(): Tracker {
  const elements = new Map<string, Element>();

  let here: readonly PageComment[] = [];

  function elementOf(id: string): Element | null {
    return elements.get(id) ?? null;
  }

  function commentOn(element: Element): PageComment | null {
    return here.find(({ id }) => elements.get(id) === element) ?? null;
  }

  function refresh(comments: readonly PageComment[]): void {
    here = comments.filter(({ page }) => page === location.pathname);

    const found = here.map(({ id, element }) => {
      return [id, findElement(element, elements.get(id))] as const;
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
    commentOn,
    place: (id, element) => void elements.set(id, element),
    refresh,
  };
}
