import { last } from "@auaust/toolkit/array";

/**
 * The modal dialog before the rest of the page, `null` when none is open.
 */
export function readModal(): Element | null {
  return last([...document.querySelectorAll("dialog:modal")]) ?? null;
}
