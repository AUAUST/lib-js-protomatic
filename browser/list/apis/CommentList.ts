import type { PageComment } from "../../client/index.ts";

export interface CommentListOptions {
  /**
   * Whether a comment has an element, not showing in this page where it was left.
   */
  isAway: (comment: PageComment) => boolean;
  /**
   * Whether the agent acted on it, which lists it apart.
   */
  isHandled: (comment: PageComment) => boolean;
  summarize: (comment: PageComment) => string;
  /**
   * What the list opens beside, unless its author moved it.
   */
  anchor: () => DOMRect;
  onOpen: (id: string) => void;
}

export interface CommentList {
  isOpen: () => boolean;
  toggle: (open: boolean) => void;
  show: (comments: readonly PageComment[]) => void;
}
