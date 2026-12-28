import type { SavedEntry } from "#notes/types/SavedEntry.ts";

export interface SavedNote extends SavedEntry {
  visit: string;
  written?: string;
  changed?: string;
}
