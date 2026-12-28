export interface CodeVersion {
  commit: string;
  /**
   * Whether files changed since that commit.
   */
  changed: boolean;
}
