/**
 * What the author of a note says back once it was answered, standing on what
 * the note is about.
 */
export interface Reply {
  text: string;
  /**
   * When it was last changed, which renewed its note: an answer covering that
   * version follows it.
   */
  changed: string;
}
