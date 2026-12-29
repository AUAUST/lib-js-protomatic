import { join, map } from "@auaust/toolkit/array";

export function labelOf(element: Element): string {
  const id = element.id && `#${element.id}`;

  const classes = map([...element.classList], (name) => `.${name}`);

  return `${element.localName}${id}${join(classes, "")}`;
}
