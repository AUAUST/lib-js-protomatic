import { ancestorsOf } from "./ancestorsOf.ts";

export function readCustomElement(element: Element): string | null {
  return (
    [element, ...ancestorsOf(element)].find(({ localName }) => {
      return localName.includes("-");
    })?.localName ?? null
  );
}
