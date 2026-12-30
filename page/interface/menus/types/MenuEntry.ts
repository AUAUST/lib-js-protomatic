/**
 * An entry of a menu, as it stands now.
 */
export interface MenuEntry {
  /**
   * Tells it from the others of its menu, whatever it reads.
   */
  id: string;
  text: string;
  /**
   * What names it where its text does not.
   */
  label?: string;
  title?: string;
  /**
   * The key pressed with `Alt` for it, which another listens to.
   */
  shortcut?: string;
  isDisabled?: boolean;
  /**
   * What it is a link to, `run` taking a plain press and the browser any other.
   */
  address?: string;
  /**
   * What colors it, plain without one.
   */
  tone?: "good" | "bad";
  /**
   * Whether what it stands for holds now, missing when it stands for nothing.
   */
  isChosen?: boolean;
  /**
   * What the menu it opens holds.
   */
  entries?(): readonly MenuEntry[];
  /**
   * Whether a first tap only opens that menu, a second one acting, as where
   * acting closes it.
   */
  isOpenedFirst?: boolean;
  /**
   * Acts once pressed, the menu staying open unless it is closed.
   */
  run?(): void;
  /**
   * Turns it into a field once pressed, told what is typed there, its blanks
   * settled, when it is not empty.
   */
  onType?(text: string): void;
  /**
   * What a small button at its right does, `label` naming it.
   */
  aside?: { text: string; label: string; run(): void };
}
