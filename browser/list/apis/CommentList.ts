import type { PageComment } from "../../client/index.ts";

export interface CommentList {
  isOpen: () => boolean;
  toggle: (open: boolean) => void;
  show: (comments: readonly PageComment[]) => void;
}
