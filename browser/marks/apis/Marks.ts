import type { PageComment } from "../../client/index.ts";

export interface Mark {
  comment: PageComment;
  element: Element;
}

export interface MarksEvents {
  onOpen: (id: string) => void;
  /**
   * A marked element appeared or stopped showing.
   */
  onChange: () => void;
}

export interface Marks {
  show: (marks: readonly Mark[]) => void;
}
