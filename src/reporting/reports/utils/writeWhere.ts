import { join } from "@auaust/toolkit/array";
import { split } from "@auaust/toolkit/string";

import type { LocatedComment } from "#reporting/reports/types";

export function writeWhere(
  { address, moment, told }: LocatedComment,
  previous?: LocatedComment,
): string {
  const [page = "", step = ""] = split(address, "#");

  const isSamePage = (
    previous !== undefined && split(previous.address, "#")[0] === page
  );

  const isSameMoment = (
    previous?.moment === moment && join(previous.told) === join(told)
  );

  if (isSamePage && isSameMoment) {
    return previous.address === address
      ? "Same page and window as above"
      : `Same page and window as above, at #${step}`;
  }

  return join([`At ${address}`, moment, ...told], ", ");
}
