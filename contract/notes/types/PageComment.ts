import type { CommentKind } from "#notes/types/CommentKind.ts";
import type { CommentTexts } from "#notes/types/CommentTexts.ts";
import type { ElementReach } from "#notes/types/ElementReach.ts";
import type { ElementRecord } from "#notes/types/ElementRecord.ts";
import type { ElementSource } from "#notes/types/ElementSource.ts";
import type { Note } from "#notes/types/Note.ts";
import type { Reaction } from "#notes/types/Reaction.ts";
import type { VariantVerdict } from "#notes/types/VariantVerdict.ts";

export interface PageComment extends CommentTexts, Note {
  /**
   * `null` when it is on the whole page, its path empty where nothing
   * was told of it.
   */
  element: ElementRecord | null;
  /**
   * What tells where the element is written, `null` when the page did not say
   * or no element was chosen.
   */
  source: ElementSource | null;
  /**
   * What a change to the element would concern in its page, `null` where
   * the page did not say.
   */
  reach: ElementReach | null;
  /**
   * Those named by its author, each with a text.
   */
  kinds: readonly CommentKind[];
  reactions: readonly Reaction[];
  /**
   * What it settles of its variant, `null` when it is no such verdict.
   */
  verdict: VariantVerdict | null;
  facts: unknown;
}
