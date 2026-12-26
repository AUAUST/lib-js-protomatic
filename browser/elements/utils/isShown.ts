import { childrenOf } from "./childrenOf.ts";

export function isShown(element: Element): boolean {
  return element.checkVisibility() || childrenOf(element).some(isShown);
}
