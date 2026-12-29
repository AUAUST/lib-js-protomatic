import { endsWith } from "@auaust/toolkit/string";

/**
 * Whether an element rests on its items alone, each scroll of it by a script
 * reaching the next one however short it is.
 */
export function isStepped(element: Element): boolean {
  return endsWith(getComputedStyle(element).scrollSnapType, "mandatory");
}
