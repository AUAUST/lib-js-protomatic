import { readNamedVariant } from "#page/authoring/visits/operations/readNamedVariant.ts";
import { readVariant } from "#page/authoring/visits/operations/readVariant.ts";

/**
 * The name of the variant an element is of, that of its container over the one
 * the page shows, which alone tells for the whole page.
 */
export function readVariantOn(element: Element | null): string | null {
  return (element && readNamedVariant(element)) ?? readVariant()?.name ?? null;
}
