export interface PlacementOptions {
  /**
   * What the author holds to move it.
   */
  grip: HTMLElement;
  /**
   * What a comment is on, `null` when nothing of it shows.
   */
  elementOf(id: string): Element | null;
  onDrag(): void;
}
