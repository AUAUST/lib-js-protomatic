import type { Surroundings } from "#page/sources/types/Surroundings.ts";

/**
 * A rule under conditions that hold, whatever it selects.
 */
export interface PageRule extends Surroundings {
  selector: string;
  style: CSSStyleDeclaration;
}
