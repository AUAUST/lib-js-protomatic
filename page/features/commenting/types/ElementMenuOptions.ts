import type { Entry, Tag } from "#notes";
import type { Composing } from "#page/authoring/attachments";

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
   * Opens the panel of a comment, on what its author goes on writing
   * when it is told.
   */
  onOpen(id: string, composing?: Composing): void;
  onClose(): void;
}
