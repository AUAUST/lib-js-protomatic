import type { Build } from "../../../src/remarks/types/Build.ts";

export type KeyHandler = (event: KeyboardEvent) => boolean;

export interface LayerHost {
  /**
   * What the layer was built from.
   */
  build: Build;
  element: HTMLElement;
  root: ShadowRoot;
  /**
   * Hands each key pressed to the handler before the page; `true` keeps it from
   * both page and browser.
   */
  onKey: (handler: KeyHandler) => void;
}
