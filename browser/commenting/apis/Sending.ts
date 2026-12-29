import type { BarOutcome } from "../../bar/index.ts";
import type { CommentClient, PageComment } from "../../client/index.ts";
import type { CommentBook } from "../../comments/index.ts";
import type { Writer } from "../../writing/index.ts";
import type { CommentPlaces } from "./CommentPlaces.ts";
import type { PageKeeper } from "./PageKeeper.ts";

export interface SendingOptions {
  book: CommentBook<PageComment>;
  writer: Writer<PageComment>;
  client: CommentClient;
  keeper: PageKeeper;
  places: CommentPlaces;
  /**
   * Reads the server's comments again, failing on nothing.
   */
  reread: () => Promise<void>;
  /**
   * Told as a Send begins and ends.
   */
  onChange: () => void;
}

/**
 * Telling the agent the author is done, once all they wrote is saved.
 */
export interface Sending {
  state: () => "idle" | "busy" | "failed";
  send: () => Promise<BarOutcome>;
}
