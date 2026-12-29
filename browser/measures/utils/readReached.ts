import type { Reached } from "../../../src/steps/types/Reached.ts";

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
    title: hidden.some((selector) => title?.closest(selector))
      ? ""
      : document.title,
  };
}
