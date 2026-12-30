/**
 * What is done to an action of a page, `path` leading to it by the ids of those
 * it is under. `gather` is asked before another page acts for all.
 */
export type AskedAction =
  | { what: "leave" }
  | {
      what: "aside" | "gather" | "mode" | "run";
      path: readonly string[];
    }
  | {
      what: "type";
      path: readonly string[];
      text: string;
    };
