import type { Note } from "../../client/index.ts";
import type { Writer, WriterOptions } from "./Writer.ts";

/**
 * Every writer of the layer, one at most having its panel open.
 */
export interface Writing {
  createWriter: <Kept extends Note>(
    options: WriterOptions<Kept>,
  ) => Writer<Kept>;
  /**
   * Closes the panel open, whichever writer it is of.
   */
  close: () => void;
}
