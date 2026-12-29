import type { ElementNames } from "../../../contract/notes/index.ts";
import { isPrivate } from "../../privacy/index.ts";

const longest = 60;

/**
 * What code may call an element by, long values and those of private
 * elements left out.
 */
export function readNames(element: Element): ElementNames {
  const isHidden = isPrivate(element);

  return {
    tag: element.localName,
    id: element.id,
    classes: [...element.classList],
    attributes: Object.fromEntries(
      [...element.attributes]
        .filter(({ name }) => name.startsWith("data-"))
        .map(({ name, value }) => [
          name,
          isHidden || value.length > longest ? "" : value,
        ]),
    ),
  };
}

export function isNamed({
  tag,
  id,
  classes,
  attributes,
}: ElementNames): boolean {
  return (
    tag.includes("-") ||
    id !== "" ||
    classes.length > 0 ||
    Object.keys(attributes).length > 0
  );
}
