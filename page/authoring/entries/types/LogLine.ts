import type { EntryPlace } from "#page/authoring/attachments";

/**
 * One thing said of a comment, as its author reads it.
 */
export interface LogLine {
  /**
   * What is meant by it, `""` when the text tells it.
   */
  meaning: string;
  text: string;
  /**
   * What a press on it changes, `null` when it is fixed.
   */
  at: EntryPlace | null;
}
