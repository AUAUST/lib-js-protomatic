import type { AuthoredRule, TextFile } from "#sources/types";

/**
 * The files of a project, each read once.
 */
export interface SourceReader {
  /**
   * The file a style sheet or page of the page at `address` is, `null` when
   * none is on disk.
   */
  fileOf(source: string, address: string): Promise<string | null>;
  /**
   * The rules a file writes, those it imports by a relative path included.
   */
  rulesOf(file: string): Promise<readonly AuthoredRule[]>;
  /**
   * The files the page at `address` loaded, in order and style sheets aside,
   * from their paths, or without these from what the page and server tell.
   */
  readLoaded(
    address: string,
    paths: readonly string[] | null,
  ): Promise<readonly TextFile[]>;
  /**
   * The files of every folder of the project, style sheets aside.
   */
  readEvery(): Promise<readonly TextFile[]>;
}
