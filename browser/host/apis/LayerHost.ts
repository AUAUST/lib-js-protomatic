import type { Build } from "../../../contract/notes/index.ts";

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
  /**
   * Hides the whole layer, deaf to the keys, until `Alt+Space` or a reload.
   */
  turnOff: () => void;
  /**
   * Tells the handler each time the layer is turned off, or on again.
   */
  onTurn: (handler: (isOn: boolean) => void) => void;
}
