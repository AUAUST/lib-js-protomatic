import { map } from "@auaust/toolkit/array";

import type { BarAction } from "#page/features/bar";
import type { SharedPages } from "#page/features/sharing/apis";

/**
 * The pages open, each to act on once pressed.
 */
export function listPages({
  all,
  acted,
  ask,
}: SharedPages): readonly BarAction[] {
  const current = acted();

  return map([...all()], ([page, { name, address }]) => {
    return {
      id: page,
      text: name,
      title: address,
      isChosen: page === current,
      run: () => void ask(page, { what: "act" }),
    };
  });
}
