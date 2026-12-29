import type { PageState } from "#exchange";
import type { Privacy } from "#privacy";

export interface Step {
  address: string;
  window: { width: number; height: number } | null;
  colorScheme: "light" | "dark" | null;
  /**
   * `null` when none is kept, the page then opened at its address alone.
   */
  state: PageState | null;
  /**
   * The storage keys it was kept without.
   */
  leftOut: readonly string[];
  /**
   * What its project keeps private, for whatever reads the page.
   */
  privacy: Privacy;
}
