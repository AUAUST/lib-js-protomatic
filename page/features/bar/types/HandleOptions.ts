export interface HandleOptions {
  /**
   * Whether it stands at the top left, its place forgotten once the page is left,
   * instead of the bottom right.
   */
  isAtStart: boolean;
  onPress(isTouch: boolean): void;
  onDrag(): void;
}
