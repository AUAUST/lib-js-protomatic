import type { SavedEntry } from "#notes/types/SavedEntry.ts";

export interface SavedVisit extends SavedEntry {
  session: string;
}
