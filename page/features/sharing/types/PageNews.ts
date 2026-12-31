/**
 * What the author did in one page that holds for all: `call` opened its bar,
 * `place` gave the text to a comment.
 */
export type PageNews =
  | { type: "call" }
  | { type: "stop" }
  | { type: "pick"; text: string }
  | { type: "place"; text: string };
