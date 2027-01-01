/**
 * What a server asks its pages, again until each answers.
 */
export interface MeasureRequest {
  id: string;
  comments: readonly string[];
  /**
   * Those that showed before, worth waiting for.
   */
  expected: readonly string[];
}
