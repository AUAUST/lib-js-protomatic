import type { MeasuredElement } from "#checks/types/MeasuredElement.ts";
import type { PageError } from "#checks/types/PageError.ts";
import type { PlacedBox } from "#checks/types/PlacedBox.ts";

/**
 * What a page shows at one moment.
 */
export interface PageMeasure {
  address: string;
  window: { width: number; height: number };
  /**
   * By the id of their comment, `null` when they do not show.
   */
  elements: Readonly<Record<string, MeasuredElement | null>>;
  boxes: readonly PlacedBox[];
  errors: readonly PageError[];
}
