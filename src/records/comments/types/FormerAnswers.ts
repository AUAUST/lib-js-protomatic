/**
 * What a version knowing no state kept of the comments marked as handled.
 */
export interface FormerAnswers {
  /**
   * When each had last changed, by its id.
   */
  comments: Readonly<Record<string, string>>;
}
