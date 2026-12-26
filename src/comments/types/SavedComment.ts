import type { SavedEntry } from "#comments/types/SavedEntry.ts";

export interface SavedComment extends SavedEntry {
  visit: string;
}
