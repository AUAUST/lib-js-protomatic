/**
 * A rule applying to an element only while its reader does something, such
 * as pointing at it.
 */
export interface PassingRule {
  selector: string;
  declarations: string;
  /**
   * The computed styles it decides, through custom properties included.
   */
  names: readonly string[];
  isOn: boolean;
  /**
   * Whether it selects the element, rather than one around it.
   */
  isOwn: boolean;
}
