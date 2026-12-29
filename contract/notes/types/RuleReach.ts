export interface RuleReach {
  selector: string;
  /**
   * How many elements of the page it draws, those hidden included.
   */
  drawn: number;
}
