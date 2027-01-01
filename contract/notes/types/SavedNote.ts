import type { Judgement } from "#notes/types/Judgement.ts";
import type { SavedEntry } from "#notes/types/SavedEntry.ts";

export interface SavedNote extends SavedEntry {
  visit: string;
  written?: string;
  changed?: string;
  judgement?: Judgement | null;
}
