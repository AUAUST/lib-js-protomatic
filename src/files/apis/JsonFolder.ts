/**
 * The JSON files of one folder, by their names.
 */
export interface JsonFolder {
  /**
   * What a file holds, `null` when it does not exist.
   *
   * @throws {Error} When it cannot be read.
   */
  read<Entry>(name: string): Promise<Entry | null>;
  /**
   * Replaces a file, creating the folder when it is missing.
   */
  write(name: string, value: unknown): Promise<void>;
}
