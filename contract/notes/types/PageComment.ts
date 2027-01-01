import type { ElementReach } from "#notes/types/ElementReach.ts";
import type { ElementRecord } from "#notes/types/ElementRecord.ts";
import type { ElementSource } from "#notes/types/ElementSource.ts";
import type { Entry } from "#notes/types/Entry.ts";
import type { Note } from "#notes/types/Note.ts";
import type { VariantVerdict } from "#notes/types/VariantVerdict.ts";

export interface PageComment extends Note {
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
   * What its author says of it, in order, several maybe with one meaning.
   */
  entries: readonly Entry[];
  /**
   * What it settles of its variant, `null` when it is no such verdict.
   */
  verdict: VariantVerdict | null;
  facts: unknown;
}
