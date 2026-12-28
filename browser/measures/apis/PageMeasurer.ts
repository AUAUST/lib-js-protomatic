import type { MeasureRequest } from "../../../src/checks/types/MeasureRequest.ts";
import type { PageMeasure } from "../../../src/checks/types/PageMeasure.ts";

export interface PageMeasurer {
  /**
   * Measures the page once it is still and shows what is expected, or as it
   * stands when that takes too long.
   */
  measure(request: Omit<MeasureRequest, "id">): Promise<PageMeasure>;
}
