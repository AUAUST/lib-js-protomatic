import type { Composing } from "#page/authoring/attachments";
import type { PanelPlace } from "#page/authoring/editor/types/PanelPlace.ts";

/**
 * How its author left a panel, to open it again so.
 */
export interface PanelState {
  /**
   * What its author was writing, `null` when the note tells it.
   */
  composing: Composing | null;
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
