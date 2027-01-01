import type { Judgement } from "#notes/types/Judgement.ts";
import type { SavedEntry } from "#notes/types/SavedEntry.ts";
import type { Tag } from "#notes/types/Tag.ts";

export interface SavedNote extends SavedEntry {
  visit: string;
  written?: string;
  changed?: string;
  /**
   * Each without a tag where an earlier version saved it.
   */
  replies?: readonly { tag?: Tag; text: string; changed: string }[];
  judgement?: Judgement | null;
}
