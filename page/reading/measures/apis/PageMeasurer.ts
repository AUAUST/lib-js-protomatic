import type { MeasureRequest, PageMeasure } from "#exchange";

/**
 * What reads the commented elements when the server asks.
 */
export interface PageMeasurer {
  /**
   * Measures the page once it is still and shows what is expected, or as it
   * stands when that takes too long.
   */
  measure(request: Omit<MeasureRequest, "id">): Promise<PageMeasure>;
}
