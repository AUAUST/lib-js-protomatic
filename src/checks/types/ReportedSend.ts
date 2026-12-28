/**
 * A Send as its report told it.
 */
export interface ReportedSend {
  /**
   * When it was pressed.
   */
  at: string;
  /**
   * When each comment left open had last changed, by its id.
   */
  comments: Readonly<Record<string, string>>;
}
