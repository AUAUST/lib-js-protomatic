import type { ElementRecord } from "../../../contract/notes/index.ts";
import { readAround } from "../utils/readAround.ts";
import { readCustomElement } from "../utils/readCustomElement.ts";
import { readHeading } from "../utils/readHeading.ts";
import { readName } from "../utils/readName.ts";
import { readPath } from "../utils/readPath.ts";
import { readText } from "../utils/readText.ts";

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
