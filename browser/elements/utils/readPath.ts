import { finder } from "@medv/finder";

import { shadowSeparator } from "../constants.ts";

export function readPath(element: Element): string {
  const root = element.getRootNode();

  if (root instanceof ShadowRoot) {
    const path = finder(element, {
      root: root as unknown as Element,
      timeoutMs: 100,
    });

    return `${readPath(root.host)}${shadowSeparator}${path}`;
  }

  return finder(element, { timeoutMs: 100 });
}
