import type { PanelPlace } from "#page/authoring/editor/types/PanelPlace.ts";

/**
 * How its author left a panel, to open it again so.
 */
export interface PanelState {
  /**
   * The field it was opened on alone, `null` when it shows each.
   */
  field: string | null;
  /**
   * The field written in last, with its caret or selection.
   */
  focus: {
    name: string;
    start: number;
    end: number;
    direction: HTMLTextAreaElement["selectionDirection"];
  } | null;
  place: PanelPlace;
}
