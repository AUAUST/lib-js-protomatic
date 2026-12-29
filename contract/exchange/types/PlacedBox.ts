export interface PlacedBox {
  /**
   * Its place among the elements, the same as long as none comes before it.
   */
  key: string;
  label: string;
  /**
   * The commented element it is or is in, `null` when none.
   */
  comment: string | null;
  /**
   * From the box around it, so that a box moves alone when it does.
   */
  x: number;
  y: number;
  width: number;
  height: number;
  /**
   * How far its content goes past it.
   */
  over: { x: number; y: number };
}
