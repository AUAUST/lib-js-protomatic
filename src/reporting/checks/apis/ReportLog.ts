import type { Report, ReportedSend } from "#reporting/checks/types";

/**
 * Knows which report each comment left open was first told in as it stands.
 */
export interface ReportLog {
  /**
   * The last one added, `null` before any.
   */
  latest(): Report | null;
  /**
   * The oldest report a comment left open starts from.
   */
  oldest(): Report | null;
  /**
   * Has the comments of `send` new or rewritten start from this report.
   */
  add(
    send: ReportedSend,
    texts: Report["texts"],
    before: Report["before"],
  ): void;
  /**
   * Marks a file as changed since each report.
   */
  touch(file: string): void;
  /**
   * Forgets all comments but these, and tells the reports they start from, the
   * oldest first: the latest, with no comment, when they start from none.
   */
  keep(
    comments: readonly string[],
  ): readonly { report: Report; comments: readonly string[] }[];
}
