export interface EditError {
  message: string;
  file: string | null;
  /**
   * The line at fault, or those edited when nothing tells it.
   */
  lines: readonly number[];
}
