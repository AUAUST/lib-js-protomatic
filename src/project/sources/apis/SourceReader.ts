import type { AuthoredRule, TextFile } from "#project/sources/types";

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
   * Whether git ignores a file, one made by a tool that would write over an edit.
   */
  isIgnored(file: string): Promise<boolean>;
  /**
   * Whether the server of the project wrote the markup of the page at `address`.
   */
  isServed(address: string): Promise<boolean>;
  /**
   * The rules a file writes, those it imports by a relative path included and
   * those in a file git ignores left out.
   */
  rulesOf(file: string): Promise<readonly AuthoredRule[]>;
  /**
   * The rules the `<style>` elements of every file of the project write, those
   * not read as CSS left out.
   */
  embeddedRules(): Promise<readonly AuthoredRule[]>;
  /**
   * The files the page at `address` loaded, in order, style sheets and those
   * git ignores aside, from their paths, or without these from what the
   * page and server tell.
   */
  readLoaded(
    address: string,
    paths: readonly string[] | null,
  ): Promise<readonly TextFile[]>;
  /**
   * The files the server ran to draw any of its pages, style sheets and those
   * git ignores aside.
   */
  readDrawing(): Promise<readonly TextFile[]>;
  /**
   * The files of every folder of the project, style sheets and those git
   * ignores aside.
   */
  readEvery(): Promise<readonly TextFile[]>;
}
