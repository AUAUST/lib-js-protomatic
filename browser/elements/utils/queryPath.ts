import { shadowSeparator } from "../constants.ts";

export function queryPath(path: string): Element | null {
  let root: ParentNode | null = document;

  let found: Element | null = null;

  for (const selector of path.split(shadowSeparator)) {
    found = root?.querySelector(selector) ?? null;
    root = found?.shadowRoot ?? null;
  }

  return found;
}
