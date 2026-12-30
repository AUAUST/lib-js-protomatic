import type { MeasuredPart } from "#exchange/types/MeasuredPart.ts";

/**
 * A commented element as the page shows it.
 */
export interface MeasuredElement extends MeasuredPart {
  text: string;
  /**
   * From the start of the page, in pixels.
   */
  box: { x: number; y: number; width: number; height: number };
  /**
   * What is in it, its pseudo-elements included.
   */
  parts: readonly MeasuredPart[];
  /**
   * How many more parts it has, left unmeasured.
   */
  unread: number;
  /**
   * Whether only its place told it, its words having changed.
   */
  isByPlace: boolean;
}
