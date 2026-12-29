import { attr, finder } from "@medv/finder";

import { shadowSeparator } from "#page/reading/elements/constants";
import { isPrivate } from "#page/reading/privacy";

/**
 * Whether a selector may hold an attribute, as none may of a private element.
 */
function mayHold(element: Element, name: string, value: string): boolean {
  for (
    let holder: Element | null = element;
    holder;
    holder = holder.parentElement
  ) {
    if (holder.getAttribute(name) === value && isPrivate(holder)) {
      return false;
    }
  }

  return attr(name, value);
}

export function readPath(element: Element): string {
  const options = {
    attr: (name: string, value: string) => mayHold(element, name, value),
    timeoutMs: 100,
  };

  const root = element.getRootNode();

  if (root instanceof ShadowRoot) {
    const path = finder(element, {
      root: root as unknown as Element,
      ...options,
    });

    return `${readPath(root.host)}${shadowSeparator}${path}`;
  }

  return finder(element, options);
}
