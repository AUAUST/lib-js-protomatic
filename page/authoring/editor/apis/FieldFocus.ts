import type { PanelState } from "#page/authoring/editor/types";

/**
 * Where in the fields of a panel its author writes.
 */
export interface FieldFocus {
  /**
   * The field written in last, with its caret or selection.
   */
  read(): PanelState["focus"];
  /**
   * Holds where the author was, for the next `take`.
   */
  set(left: PanelState["focus"]): void;
  /**
   * Focuses the field its author was in, otherwise the first one written in,
   * otherwise the first one.
   */
  take(): void;
  /**
   * Whether its author is in a field now.
   */
  isHeld(): boolean;
  /**
   * Gives up the focus of whatever holds it in the panel.
   */
  leave(): void;
}
