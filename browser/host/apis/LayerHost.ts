export type KeyHandler = (event: KeyboardEvent) => boolean;

export interface LayerHost {
  element: HTMLElement;
  root: ShadowRoot;
  /**
   * Hands each key pressed to the handler before the page; `true` keeps it from
   * both page and browser.
   */
  onKey: (handler: KeyHandler) => void;
}
