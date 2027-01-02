import type { SourceScope } from "#project/sources";

/**
 * Where the files of the pages are, and the server to ask of them.
 */
export interface ScopeLog {
  /**
   * `null` before the first Send.
   */
  read(): Promise<SourceScope | null>;
  write(scope: SourceScope): Promise<void>;
  /**
   * Replaces the server alone. Before the first Send, it does nothing.
   */
  follow(server: string | null): Promise<void>;
}
