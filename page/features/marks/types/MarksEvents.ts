export interface MarksEvents {
  onOpen(id: string): void;
  /**
   * A marked element appeared or stopped showing.
   */
  onChange(): void;
}
