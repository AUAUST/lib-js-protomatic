import type { PageMember } from "#page/features/sharing/ports";
import type { PageNews } from "#page/features/sharing/types";

/**
 * The other pages of the server its author has open.
 */
export interface OpenPages {
  /**
   * Makes this page one of them.
   */
  join(member: PageMember): void;
  /**
   * Has them do the same.
   */
  tell(news: PageNews): void;
  /**
   * Tells them that the server has something new.
   */
  tellChange(): void;
  /**
   * Tells them what this page holds, when it changed.
   */
  refresh(): void;
  /**
   * Whether none is open, those that stopped answering aside.
   */
  isAlone(): boolean;
  /**
   * The ids of the comments a Send waits for, which only they have.
   */
  held(): readonly string[];
  /**
   * Has them save what they hold, resolving to what the author is told when one
   * did not, `null` otherwise. One that does not answer is left out from then
   * on, until it is heard again.
   */
  save(): Promise<string | null>;
}
