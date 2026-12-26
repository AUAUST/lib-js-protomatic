import { ancestorsOf } from "./ancestorsOf.ts";
import { isShown } from "./isShown.ts";

/**
 * Whether an element shows, and no modal dialog stands before it.
 */
export function isReachable(element: Element): boolean {
  const modal = [...document.querySelectorAll("dialog:modal")].at(-1);

  return (
    isShown(element) &&
    (modal === undefined || [element, ...ancestorsOf(element)].includes(modal))
  );
}
