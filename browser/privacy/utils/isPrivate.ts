import { readPrivacy } from "../operations/keepPrivate.ts";

/**
 * Whether the project names an element, whatever holds it aside.
 */
export function isNamedPrivate(element: Element): boolean {
  return readPrivacy().elements.some((selector) => element.matches(selector));
}

/**
 * Whether the project names an element or one holding it, through the shadow
 * roots between them.
 */
export function isPrivate(node: Node): boolean {
  if (readPrivacy().elements.length === 0) {
    return false;
  }

  for (
    let holder: Node | null = node;
    holder;
    holder = holder instanceof ShadowRoot ? holder.host : holder.parentNode
  ) {
    if (holder instanceof Element && isNamedPrivate(holder)) {
      return true;
    }
  }

  return false;
}
