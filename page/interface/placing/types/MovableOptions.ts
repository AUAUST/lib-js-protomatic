export interface MovableOptions {
  /**
   * What the author holds to move the box, asked for each time, as the
   * page may redraw it.
   */
  grip(): HTMLElement;
  /**
   * What the place is kept under across pages, `null` to forget it.
   */
  name: string | null;
  /**
   * Whether the default place, given by its styles alone, is kept in view too.
   */
  isKeptInView?: boolean;
  /**
   * The author is dragging the box.
   */
  onDrag?(): void;
}
