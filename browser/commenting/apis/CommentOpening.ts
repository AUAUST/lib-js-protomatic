import type { CommentClient, PageComment } from "../../client/index.ts";
import type { Tracker } from "../../tracking/index.ts";
import type { Writer } from "../../writing/index.ts";
import type { CommentPlaces } from "./CommentPlaces.ts";
import type { PageKeeper } from "./PageKeeper.ts";

export interface CommentOpeningOptions {
  writer: Writer<PageComment>;
  tracker: Tracker;
  client: CommentClient;
  keeper: PageKeeper;
  places: CommentPlaces;
  /**
   * Told before a comment is started or opened, for what covers it to close.
   */
  onOpen: () => void;
}

/**
 * How a comment comes to be written in, new or not.
 */
export interface CommentOpening {
  /**
   * Starts a comment, on the whole page when `null`, kept once its author leaves
   * something in it, and gives its id.
   */
  start: (element: Element | null) => string;
  /**
   * Opens a comment beside its element, in its page when it is of another.
   */
  open: (id: string) => void;
  /**
   * Opens the comment on the whole page, starting it when none is open.
   */
  openPage: () => void;
  /**
   * Opens again the one a load of the page closed, if any.
   */
  reopen: () => void;
}
