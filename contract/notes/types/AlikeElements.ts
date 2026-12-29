import type { OtherLook } from "#notes/types/OtherLook.ts";

/**
 * The elements doing the job of another, drawn otherwise.
 */
export interface AlikeElements {
  /**
   * The selector telling its job.
   */
  job: string;
  /**
   * Those the most elements have, the first of them first.
   */
  looks: readonly OtherLook[];
  /**
   * How many elements have a look not listed.
   */
  rest: number;
}
