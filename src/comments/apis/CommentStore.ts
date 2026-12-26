import type { CommentFile, Submission } from "#comments/types";

export interface CommentStore {
  read(): Promise<CommentFile>;
  save(submission: Submission): Promise<void>;
  remove(id: string): Promise<void>;
  send(): Promise<void>;
}
