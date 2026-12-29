export interface EditedFile {
  file: string;
  /**
   * Its lines that are new, none when what it held before is unknown.
   */
  lines: readonly number[];
}
