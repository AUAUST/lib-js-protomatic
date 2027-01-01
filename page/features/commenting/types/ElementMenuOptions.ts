import type { Entry, Tag } from "#notes";

export interface ElementMenuOptions {
  /**
   * What a comment is on, `null` when it does not show.
   */
  elementOf(id: string): Element | null;
  /**
   * The entries a comment holds now.
   */
  entriesOf(id: string): readonly Entry[];
  /**
   * The tags to offer, in order.
   */
  listTags(): readonly Tag[];
  onReact(id: string, entries: readonly Entry[]): void;
  /**
   * Opens the panel of a comment, on one of its fields alone when it is named.
   */
  onOpen(id: string, field?: string): void;
  onClose(): void;
}
