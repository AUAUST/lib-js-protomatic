import { some } from "@auaust/toolkit/array";

import type { Reached } from "#exchange";

/**
 * Reaches nothing of this module, so a session may run it in its page. The title
 * is empty when `hidden` selects it.
 */
export function readReached(hidden: readonly string[]): Reached {
  const [navigation] = performance.getEntriesByType("navigation");

  const title = document.querySelector("title");

  return {
    loadedFrom: navigation?.name ?? location.href,
    address: location.href,
    title: (
      some(hidden, (selector) => {
        return title?.closest(selector);
      })
    )
      ? ""
      : document.title,
  };
}
