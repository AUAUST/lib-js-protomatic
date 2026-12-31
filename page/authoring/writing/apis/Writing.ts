import type { Note } from "#page/authoring/client";
import type { Writer } from "#page/authoring/writing/apis/Writer.ts";
import type { WriterOptions } from "#page/authoring/writing/types";

/**
 * Every writer of the layer, one at most having its panel open.
 */
export interface Writing {
  /**
   * Opening a note of one writer closes that of any other.
   */
  createWriter<Kept extends Note>(options: WriterOptions<Kept>): Writer<Kept>;
  /**
   * Closes the panel open, whichever writer it is of.
   */
  close(): void;
  /**
   * Closes the panel of this note, if open, as another window opens it.
   */
  release(id: string): void;
}
