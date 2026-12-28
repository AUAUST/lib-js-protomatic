import type { Note, PageComment } from "../../client/index.ts";

/**
 * One thing the author leaves in a note, on a picked element unless told, saved
 * under keys of its own.
 */
export interface Attachment<Kept extends Note = PageComment> {
  /**
   * What the author fills in; it dispatches a bubbling `input` event
   * on each change.
   */
  element: HTMLElement;
  style: string;
  fill: (comment: Kept) => void;
  read: () => Partial<Kept>;
  isBlank: (comment: Kept) => boolean;
  /**
   * What a list says of it, empty when it is blank.
   */
  summarize: (comment: Kept) => string;
  /**
   * Takes the focus once a comment opens, by one attachment at most.
   */
  focus?: () => void;
  /**
   * Acts on a key pressed while its comment is open; `true` keeps it
   * from the page.
   */
  takeKey?: (event: KeyboardEvent) => boolean;
}
