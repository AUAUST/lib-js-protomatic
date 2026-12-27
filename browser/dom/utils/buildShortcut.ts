import { build } from "./build.ts";

/**
 * Shows the key pressed with `Alt`, as the author's keyboard names it.
 */
export function buildShortcut(key: string): HTMLElement {
  const alt = navigator.userAgent.includes("Mac") ? "⌥" : "Alt+";

  return build("kbd", {}, `${alt}${key}`);
}
