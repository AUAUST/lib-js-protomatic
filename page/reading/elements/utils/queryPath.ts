import { split } from "@auaust/toolkit/string";

import { shadowSeparator } from "#page/reading/elements/constants";

export function queryPath(path: string): Element | null {
  let root: ParentNode | null = document;

  let found: Element | null = null;

  for (const selector of split(path, shadowSeparator)) {
    found = root?.querySelector(selector) ?? null;
    root = found?.shadowRoot ?? null;
  }

  return found;
}
