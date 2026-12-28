import type { ElementNames } from "../../../src/sources/types/ElementNames.ts";

const longest = 60;

/**
 * What code may call an element by, long values left out.
 */
export function readNames(element: Element): ElementNames {
  return {
    tag: element.localName,
    id: element.id,
    classes: [...element.classList],
    attributes: Object.fromEntries(
      [...element.attributes]
        .filter(({ name }) => name.startsWith("data-"))
        .map(({ name, value }) => [name, value.length > longest ? "" : value]),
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
