/**
 * What the author settles of a variant, others being judged apart.
 */
export interface VariantVerdict {
  choice: "keep" | "drop";
  /**
   * The names of the variants it was given among, itself included.
   */
  among: readonly string[];
}
