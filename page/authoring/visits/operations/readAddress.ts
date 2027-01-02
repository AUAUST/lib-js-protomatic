import { variantParameter } from "#exchange/constants";
import { listVariants } from "#page/authoring/visits/operations/listVariants.ts";

/**
 * The address to come back to the page by, naming no variant once the
 * page declares none.
 */
export function readAddress(): string {
  const address = new URL(location.href);

  if (
    listVariants().length > 0 ||
    !address.searchParams.has(variantParameter)
  ) {
    return address.href;
  }

  address.searchParams.delete(variantParameter);

  return address.href;
}
