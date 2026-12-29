import type { ServerResponse } from "node:http";

/**
 * Tells the pages listening that an answer was given, whichever store it is in.
 */
export interface AnswerStream {
  /**
   * Keeps the response open, for as long as its page listens.
   */
  open(response: ServerResponse): void;
}
