import type { PageComment } from "../../client/index.ts";

export interface Mark {
  comment: PageComment;
  element: Element;
}

export interface Marks {
  show: (marks: readonly Mark[]) => void;
}
