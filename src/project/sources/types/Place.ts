export interface Place {
  file: string;
  line: number;
  /**
   * What the line holds around the match.
   */
  text: string;
}
