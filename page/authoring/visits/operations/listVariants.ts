import type { Variant } from "#exchange";

/**
 * The variants the page declares now, in the order they are numbered.
 */
export function listVariants(): readonly Variant[] {
  return globalThis.protomatic?.variants ?? [];
}
