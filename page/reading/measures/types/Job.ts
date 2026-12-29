/**
 * What an element is for, shared with those to compare it with.
 */
export interface Job {
  /**
   * As a report tells it.
   */
  name: string;
  /**
   * Selects every element doing it, others being told apart by `isDoneBy`.
   */
  selector: string;
  /**
   * Whether an element selected does it.
   */
  isDoneBy(other: Element): boolean;
}
