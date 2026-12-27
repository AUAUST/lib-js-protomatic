import type { PageComment } from "../../client/index.ts";

/**
 * One thing the author leaves on a picked element, saved under keys of its own.
 */
export interface Attachment {
  /**
   * What the author fills in; it dispatches a bubbling `input` event
   * on each change.
   */
  element: HTMLElement;
  style: string;
  fill: (comment: PageComment) => void;
  read: () => Partial<PageComment>;
  isBlank: (comment: PageComment) => boolean;
  /**
   * What a list says of it, empty when it is blank.
   */
  summarize: (comment: PageComment) => string;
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
