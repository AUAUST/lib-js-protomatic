import type { ElementSource } from "../../../src/sources/types/ElementSource.ts";
import type { ElementRecord } from "../../elements/index.ts";

/**
 * What the author writes, by how sure they are of it, praise included.
 */
export interface CommentTexts {
  confident: string;
  unsure: string;
  /**
   * Not to forget, whatever is decided now.
   */
  remember: string;
}

/**
 * A judgement left in a few presses, each part more precise than the one before,
 * `null` where its author stopped.
 */
export interface Reaction {
  verdict: "good" | "bad";
  subject: string | null;
  point: string | null;
}

/**
 * What the page showed when the element was picked.
 */
export interface Moment {
  window: { width: number; height: number };
  scroll: { x: number; y: number };
  colorScheme: "light" | "dark";
  /**
   * The dialog or popover open last, by name.
   */
  dialog: string | null;
}

export interface PageComment extends CommentTexts, Moment {
  id: string;
  visit: string;
  /**
   * The path of the page it was left on.
   */
  page: string;
  /**
   * `null` when it is on the whole page.
   */
  element: ElementRecord | null;
  /**
   * What tells where the element is written, `null` when the page did not say
   * or no element was chosen.
   */
  source: ElementSource | null;
  reactions: readonly Reaction[];
  /**
   * Its author has not closed it yet, so it may stop short.
   */
  draft: boolean;
  /**
   * When it was first written, and last changed.
   */
  written: string;
  changed: string;
  facts: unknown;
}
