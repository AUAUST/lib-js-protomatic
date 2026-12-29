export interface PlacementOptions {
  /**
   * What the author holds to move it.
   */
  grip: HTMLElement;
  /**
   * What a comment is on, `null` when nothing of it shows.
   */
  elementOf: (id: string) => Element | null;
}

/**
 * Where the editor stands: beside what a comment is on, which it outlines.
 */
export interface Placement {
  /**
   * Puts it beside what a comment is on, and has it follow it from then on.
   */
  follow: (id: string) => void;
  /**
   * Leaves it where it is, nothing outlined.
   */
  leave: () => void;
}
