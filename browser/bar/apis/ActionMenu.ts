import type { MenuPlace } from "../../menus/index.ts";
import type { BarExtension } from "../ports/BarExtension.ts";
import type { BarOutcome } from "../types/BarOutcome.ts";

export interface ActionMenuOptions {
  /**
   * Those whose actions it offers, read again each time.
   */
  extensions: readonly BarExtension[];
  /**
   * What is pressed without closing it.
   */
  around: readonly Element[];
  /**
   * Where the handle is, beside which it opens again to tell an outcome.
   */
  beside: () => DOMRect;
  /**
   * What it covers changed.
   */
  onMove: () => void;
  /**
   * An action ended with an outcome, or the last one no longer holds.
   */
  onTell: (told: BarOutcome | null) => void;
}

/**
 * The menu of all the bar offers.
 */
export interface ActionMenu {
  /**
   * Opens it at a place, or closes it when it is open.
   */
  toggle: (place: MenuPlace) => void;
  close: () => void;
  refresh: () => void;
  bounds: () => readonly DOMRect[];
  /**
   * Whether an action it offers has this key as its shortcut.
   */
  hasShortcut: (code: string) => boolean;
}
