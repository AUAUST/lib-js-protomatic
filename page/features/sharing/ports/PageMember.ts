/**
 * What a page does as another one asks, or tells.
 */
export interface PageMember {
  /**
   * The ids of the comments a Send waits for, which only this page has.
   */
  held(): readonly string[];
  /**
   * The text being picked for, empty without one, `null` when not picking.
   */
  picked(): string | null;
  /**
   * Picks as the author began to in another page.
   */
  pick(text: string): void;
  /**
   * Leaves picking, over in another page.
   */
  stopPicking(): void;
  /**
   * Forgets a text a comment of another page holds now.
   */
  forgetText(text: string): void;
  /**
   * The author opened the one of another page.
   */
  closeBar(): void;
  /**
   * Leaves a comment, open now in another page.
   */
  release(id: string): void;
  /**
   * Resolves to whether the server has all this page held.
   */
  save(): Promise<boolean>;
  /**
   * Resolves once it shows what the server has now, or failed to.
   */
  reread(): Promise<void>;
  /**
   * Told once what the others hold changed.
   */
  onHeld(): void;
}
