import type { Reached } from "../../../src/steps/types/Reached.ts";

/**
 * Reaches nothing of this module, so a session may run it in its page.
 */
export function readReached(): Reached {
  const [navigation] = performance.getEntriesByType("navigation");

  return {
    loadedFrom: navigation?.name ?? location.href,
    address: location.href,
    title: document.title,
  };
}
