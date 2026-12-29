import type { DrawnEntry, MenuLevel } from "#page/interface/menus/types";

/**
 * The field an entry turns into while a name is typed, one at a time, which
 * keeps every menu as it is.
 */
export interface EntryTyping {
  /**
   * Whether an entry shows a field in place of its name.
   */
  isTyping(): boolean;
  /**
   * Puts a field in place of the name of the entry.
   */
  start(level: MenuLevel, drawn: DrawnEntry): void;
  /**
   * Gives the entry back, what was typed dropped.
   */
  stop(): void;
  /**
   * Forgets the field when one of these levels, leaving the page, holds it.
   */
  leave(levels: readonly MenuLevel[]): void;
  /**
   * Takes the keys of the field, `null` when it has not the focus.
   */
  takeKey(key: string): boolean | null;
}
