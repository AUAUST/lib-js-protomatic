import type { Answer, Answers } from "#exchange";
import type { NoteFile, Removal, SavedSubmission } from "#notes";
import type { SourceScope } from "#project/sources";
import type { Answered, Reported, Sent } from "#records/comments/types";

/**
 * The files of a folder of comments, each written whole or not at all.
 */
export interface CommentStore {
  /**
   * Empty before the first comment.
   */
  read(): Promise<NoteFile>;
  /**
   * Replaces the entries of the same ids, unless a newer version of the comment
   * is there or was removed.
   */
  save(submission: SavedSubmission): Promise<void>;
  /**
   * Takes away the visits and sessions no comment needs any more too. Leaves a
   * comment changed since `changed`, and tells whether none is there any more.
   * Its answers go with it.
   */
  remove(id: string, { changed }: Removal): Promise<boolean>;
  /**
   * Answers the comments needing no agent to read them first, unless a report
   * told them, then tells the agent the author is done, where they were, and
   * where the pages' files are.
   */
  send(scope: SourceScope, address: string | null): Promise<void>;
  /**
   * The last Send, `null` before the first.
   */
  readSent(): Promise<Sent | null>;
  /**
   * Where the pages' files were at the last Send, and the server to ask of them
   * since, `null` before the first.
   */
  readScope(): Promise<SourceScope | null>;
  /**
   * Has `readScope` name `server`, the one whose pages the author is on since
   * the last Send. Before the first, it does nothing.
   */
  followServer(server: string | null): Promise<void>;
  /**
   * What the last report held, `null` before the first.
   */
  readReported(): Promise<Reported | null>;
  /**
   * What agents answered, those an earlier version marked as handled being done.
   */
  readAnswers(): Promise<Answers>;
  /**
   * Answers comments, each as an agent was last told it, so that what its author
   * changed since stays open, and keeps those before that held a note.
   */
  answer(
    ids: readonly string[],
    given: Pick<Answer, "state" | "note" | "edit">,
  ): Promise<Answered>;
  /**
   * Tells each answer given and each report, by any process, until what it
   * returns is called.
   */
  watchProgress(onProgress: () => void): () => void;
  /**
   * Replaces what `readReported` answers.
   */
  saveReported(reported: Reported): Promise<void>;
}
