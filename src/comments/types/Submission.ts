import type { SavedComment } from "#comments/types/SavedComment.ts";
import type { SavedEntry } from "#comments/types/SavedEntry.ts";
import type { SavedVisit } from "#comments/types/SavedVisit.ts";

export interface Submission {
  comment: SavedComment;
  visit: SavedVisit;
  session: SavedEntry;
}
