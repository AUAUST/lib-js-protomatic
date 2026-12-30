import type { SharingMessage } from "#page/features/sharing/types";

/**
 * What the pages of a server and the bar they share reach each other by.
 */
export interface SharingChannel {
  /**
   * Starts hearing the others, once whoever made it is ready to.
   */
  open(): void;
  /**
   * Tells all the others, nothing once the page is left.
   */
  post(message: SharingMessage): void;
}
