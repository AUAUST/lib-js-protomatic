import type { Tag } from "../../../contract/notes/index.ts";
import type { Reaction } from "../../client/index.ts";
import type { Point } from "../../placing/index.ts";

export interface ElementMenuOptions {
  /**
   * What a comment is on, `null` when it does not show.
   */
  elementOf: (id: string) => Element | null;
  /**
   * The reactions a comment holds now.
   */
  reactionsOf: (id: string) => readonly Reaction[];
  /**
   * The tags to offer, in order.
   */
  listTags: () => readonly Tag[];
  onReact: (id: string, reactions: readonly Reaction[]) => void;
  /**
   * Opens the panel of a comment, on one of its fields alone when it is named.
   */
  onOpen: (id: string, field?: string) => void;
  onClose: () => void;
}

export interface ElementMenu {
  /**
   * Opens on a comment and its element, its first entry at a point, or on the
   * element when `null`.
   */
  open: (id: string, element: Element, at: Point | null) => void;
  close: () => void;
  /**
   * Shows the comment as it is now.
   */
  refresh: () => void;
}
