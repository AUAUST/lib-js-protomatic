import type { Note } from "#page/client";
import type { Writer } from "#page/writing/apis/Writer.ts";
import type { WriterOptions } from "#page/writing/types";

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
}
