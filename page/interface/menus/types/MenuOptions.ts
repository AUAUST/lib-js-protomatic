export interface MenuOptions {
  /**
   * What stands under its row, a text field there keeping its keys once written
   * in, `Escape` aside.
   */
  foot?(): HTMLElement | null;
  /**
   * What is pressed without closing the menu, besides its entries.
   */
  around?: readonly Element[];
  /**
   * Whether it stays wherever its author presses.
   */
  isHeld?(): boolean;
  /**
   * Whether it leaves the keys and the focus alone, and only its owner closes it.
   */
  isLasting?: boolean;
  /**
   * Told once a menu of it opened or closed, what it covers having changed.
   */
  onMove?(): void;
  onClose?(): void;
}
