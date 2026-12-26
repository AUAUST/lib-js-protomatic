import type { SavedEntry } from "#comments/types/SavedEntry.ts";

export interface SavedVisit extends SavedEntry {
  session: string;
}
