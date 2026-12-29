import { parentOf } from "#page/reading/elements/utils/parentOf.ts";

export function ancestorsOf(element: Element): readonly Element[] {
  const parent = parentOf(element);

  return parent ? [parent, ...ancestorsOf(parent)] : [];
}
