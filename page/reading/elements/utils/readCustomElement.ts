import { find } from "@auaust/toolkit/array";
import { includes } from "@auaust/toolkit/string";

import { ancestorsOf } from "#page/reading/elements/utils/ancestorsOf.ts";

export function readCustomElement(element: Element): string | null {
  return (
    find([element, ...ancestorsOf(element)], ({ localName }) => {
      return includes(localName, "-");
    })?.localName ?? null
  );
}
