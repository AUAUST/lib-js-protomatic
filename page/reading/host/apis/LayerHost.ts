import type { Build } from "#notes";
import type { Standing } from "#page/reading/host/apis/Standing.ts";
import type { KeyHandler } from "#page/reading/host/types";

/**
 * Where the layer is drawn, apart from the styles and events of the page.
 */
export interface LayerHost extends Standing {
  /**
   * What the layer was built from.
   */
  build: Build;
  /**
   * The one element the layer adds to the page.
   */
  element: HTMLElement;
  /**
   * What holds every part of the layer.
   */
  root: ShadowRoot;
  /**
   * Hands each key pressed to the handler before the page; `true` keeps it from
   * both page and browser.
   */
  onKey(handler: KeyHandler): void;
  /**
   * Hides the whole layer, deaf to the keys, until `Alt+Space` or a reload.
   */
  turnOff(): void;
  /**
   * Tells the handler each time the layer is turned off, or on again.
   */
  onTurn(handler: (isOn: boolean) => void): void;
}
