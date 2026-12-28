import type { CodeVersion } from "#notes/types/CodeVersion.ts";

export interface Visit {
  id: string;
  session: string;
  address: string;
  title: string;
  language: string;
  /**
   * `null` when the server knows none, or has not answered yet.
   */
  code: CodeVersion | null;
  facts: unknown;
}
