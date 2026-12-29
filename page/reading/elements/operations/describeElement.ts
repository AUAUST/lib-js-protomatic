import { readAround } from "#page/reading/elements/operations/readAround.ts";
import { readHeading } from "#page/reading/elements/operations/readHeading.ts";
import { readName } from "#page/reading/elements/operations/readName.ts";
import { readPath } from "#page/reading/elements/operations/readPath.ts";
import { readText } from "#page/reading/elements/operations/readText.ts";
import { readCustomElement } from "#page/reading/elements/utils/readCustomElement.ts";
import type { ElementRecord } from "#notes";

export function describeElement(element: Element): ElementRecord {
  const text = readText(element);

  return {
    name: readName(element),
    tag: element.localName,
    path: readPath(element),
    customElement: readCustomElement(element),
    heading: readHeading(element),
    text,
    around: readAround(element, text),
  };
}
