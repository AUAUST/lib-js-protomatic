import type { PassingRule } from "../../../src/checks/types/PassingRule.ts";

export interface PassingReader {
  /**
   * The rules a passing state turns on for an element or its pseudo-element.
   */
  read: (element: Element, pseudo: string) => readonly PassingRule[];
  /**
   * The selectors of those on now, anywhere, that may move boxes.
   */
  shifting: () => readonly string[];
}
