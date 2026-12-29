import { readText } from "#page/reading/elements/operations/readText.ts";

const limit = 40;

export function readName(element: Element): string {
  const text = readText(element);

  const words = text.length > limit ? `${text.slice(0, limit)}…` : text;

  return words ? `${element.localName} “${words}”` : element.localName;
}
