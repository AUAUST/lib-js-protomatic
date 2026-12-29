import type { PageComment } from "../../client/index.ts";
import type { CommentBook } from "../../comments/index.ts";
import type { Picker } from "../../picker/index.ts";
import type { Tracker } from "../../tracking/index.ts";
import type { Writer } from "../../writing/index.ts";
import type { CommentOpening } from "./CommentOpening.ts";

export interface CommentPickingOptions {
  book: CommentBook<PageComment>;
  writer: Writer<PageComment>;
  tracker: Tracker;
  opening: CommentOpening;
  /**
   * What a comment is on, `null` when it does not show.
   */
  elementOf: (id: string) => Element | null;
  /**
   * Told as picking begins, for what covers the page to close.
   */
  onStart: () => void;
  /**
   * Told once picking began or ended.
   */
  onChange: () => void;
}

/**
 * Picking an element, then choosing in its menu what to say of it.
 */
export interface CommentPicking extends Picker {
  isPicking: () => boolean;
  /**
   * Shows in the menu the comment as it is now.
   */
  refresh: () => void;
  /**
   * Leaves picking and closes the menu.
   */
  leave: () => void;
}
