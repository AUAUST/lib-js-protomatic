import type { MeasuredElement } from "#exchange/types/MeasuredElement.ts";
import type { PageError } from "#exchange/types/PageError.ts";
import type { PlacedBox } from "#exchange/types/PlacedBox.ts";

/**
 * What a page shows at one moment.
 */
export interface PageMeasure {
  /**
   * The address its document was loaded from, `address` being where its scripts
   * may have taken it since.
   */
  loadedFrom: string;
  address: string;
  title: string;
  window: { width: number; height: number };
  /**
   * By the id of their comment, `null` when they do not show.
   */
  elements: Readonly<Record<string, MeasuredElement | null>>;
  boxes: readonly PlacedBox[];
  /**
   * The rules on only while the reader does something, that may move boxes.
   */
  shifting: readonly string[];
  errors: readonly PageError[];
}
