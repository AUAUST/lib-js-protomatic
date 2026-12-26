import type { SavedComment } from "#comments/types/SavedComment.ts";
import type { SavedEntry } from "#comments/types/SavedEntry.ts";
import type { SavedVisit } from "#comments/types/SavedVisit.ts";

export interface CommentFile {
  sessions: readonly SavedEntry[];
  visits: readonly SavedVisit[];
  comments: readonly SavedComment[];
}
