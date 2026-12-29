import { keys } from "@auaust/toolkit/object";
import { includes } from "@auaust/toolkit/string";

import type { ElementNames } from "#notes";

export function isNamed({
  tag,
  id,
  classes,
  attributes,
}: ElementNames): boolean {
  return (
    includes(tag, "-") ||
    id !== "" ||
    classes.length > 0 ||
    keys(attributes).length > 0
  );
}
