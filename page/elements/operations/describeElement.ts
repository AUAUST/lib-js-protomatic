import { readAround } from "#page/elements/operations/readAround.ts";
import { readHeading } from "#page/elements/operations/readHeading.ts";
import { readName } from "#page/elements/operations/readName.ts";
import { readPath } from "#page/elements/operations/readPath.ts";
import { readText } from "#page/elements/operations/readText.ts";
import { readCustomElement } from "#page/elements/utils/readCustomElement.ts";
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
