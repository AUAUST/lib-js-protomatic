import { some } from "@auaust/toolkit/array";

/**
 * Whether an event of the layer fell on what covers the page while picking, its
 * author then judging the page under it.
 */
export function isOnShield(path: readonly EventTarget[]): boolean {
  return some(path, (target) => {
    return target instanceof Element && target.matches(".shield");
  });
}
