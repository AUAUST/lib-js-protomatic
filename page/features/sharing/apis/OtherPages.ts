import type { PageState } from "#page/features/sharing/types";

/**
 * The other pages, as each told last.
 */
export interface OtherPages {
  /**
   * Whether none is open, those silent included.
   */
  isEmpty(): boolean;
  /**
   * The state of each by its id, those that stopped answering aside.
   */
  heard(): ReadonlyMap<string, PageState>;
  /**
   * The ids of the comments a Send waits for, which only they have.
   */
  held(): readonly string[];
  /**
   * Takes the state one tells, once this page shows what that one changed.
   */
  take(page: string, state: PageState): Promise<void>;
  /**
   * One told something, whatever it is.
   */
  hear(page: string): void;
  /**
   * Leaves one out until it is heard again.
   */
  silence(page: string): void;
  /**
   * One closed. Tells whether it held something still.
   */
  forget(page: string): boolean;
  /**
   * Forgets all, as this page closes.
   */
  clear(): void;
}
