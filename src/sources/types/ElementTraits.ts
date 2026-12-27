import type { ElementSource } from "#sources/types/ElementSource.ts";

/**
 * What code may write of an element.
 */
export interface ElementTraits extends Pick<
  ElementSource,
  "id" | "classes" | "texts"
> {
  tag: string;
}
