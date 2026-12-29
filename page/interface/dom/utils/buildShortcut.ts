import { includes } from "@auaust/toolkit/string";

import { build } from "#page/interface/dom/utils/build.ts";

/**
 * Shows the key pressed with `Alt`, as the author's keyboard names it.
 */
export function buildShortcut(key: string): HTMLElement {
  const alt = includes(navigator.userAgent, "Mac") ? "⌥" : "Alt+";

  return build("kbd", {}, `${alt}${key}`);
}
