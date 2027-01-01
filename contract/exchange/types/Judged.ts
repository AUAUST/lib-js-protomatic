/**
 * What tells where a comment stands in front of its answers.
 */
export interface Judged {
  id: string;
  changed?: string;
  /**
   * What its author last settled of it, `choice` being `null` once taken back,
   * `on` the version of its words then.
   */
  judgement?: {
    choice: "keep" | "drop" | null;
    on: string;
    changed: string;
  } | null;
  /**
   * What it settles of a variant, which leaves nothing else to judge.
   */
  verdict?: unknown;
}
