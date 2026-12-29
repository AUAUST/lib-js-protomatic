import type { Tag } from "#notes";
import type { Reaction } from "#page/authoring/client";

export interface ElementMenuOptions {
  /**
   * What a comment is on, `null` when it does not show.
   */
  elementOf(id: string): Element | null;
  /**
   * The reactions a comment holds now.
   */
  reactionsOf(id: string): readonly Reaction[];
  /**
   * The tags to offer, in order.
   */
  listTags(): readonly Tag[];
  onReact(id: string, reactions: readonly Reaction[]): void;
  /**
   * Opens the panel of a comment, on one of its fields alone when it is named.
   */
  onOpen(id: string, field?: string): void;
  onClose(): void;
}
