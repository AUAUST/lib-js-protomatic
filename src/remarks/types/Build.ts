export interface Build {
  version: string;
  /**
   * `null` when built out of any repository.
   */
  code: { commit: string; changed: boolean } | null;
}
