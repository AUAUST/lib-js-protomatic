/**
 * The requests a server is still answering.
 */
export interface OpenAnswers {
  /**
   * `answered` never rejects.
   */
  add(answered: Promise<void>): void;
  /**
   * Resolves once none is left, those added meanwhile included.
   */
  settle(): Promise<void>;
}
