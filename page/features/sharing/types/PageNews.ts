/**
 * What the author did in one page that holds for all: `call` opened its bar,
 * `place` gave a comment the text, `open` opened or changed one.
 */
export type PageNews =
  | { type: "call" }
  | { type: "stop" }
  | { type: "pick"; text: string }
  | { type: "place"; text: string }
  | { type: "open"; id: string };
