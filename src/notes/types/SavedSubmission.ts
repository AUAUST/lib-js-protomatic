import type { SavedEntry } from "#notes/types/SavedEntry.ts";
import type { SavedNote } from "#notes/types/SavedNote.ts";
import type { SavedVisit } from "#notes/types/SavedVisit.ts";

export interface SavedSubmission {
  comment: SavedNote;
  visit: SavedVisit;
  session: SavedEntry;
}
