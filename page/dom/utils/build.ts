import { assign } from "@auaust/toolkit/object";

export function build<Tag extends keyof HTMLElementTagNameMap>(
  tag: Tag,
  properties: Partial<HTMLElementTagNameMap[Tag]> = {},
  ...children: readonly (Node | string)[]
): HTMLElementTagNameMap[Tag] {
  const element = document.createElement(tag);

  assign(element as HTMLElement, properties);

  element.append(...children);

  return element;
}
