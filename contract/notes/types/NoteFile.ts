import type { SavedEntry } from "#notes/types/SavedEntry.ts";
import type { SavedNote } from "#notes/types/SavedNote.ts";
import type { SavedVisit } from "#notes/types/SavedVisit.ts";

export interface NoteFile {
  sessions: readonly SavedEntry[];
  visits: readonly SavedVisit[];
  comments: readonly SavedNote[];
}
