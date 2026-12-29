import type { MenuLevel } from "../types/MenuLevel.ts";

/**
 * The buttons of a menu its author may press, in order.
 */
export function enabledIn({ drawn }: MenuLevel): readonly HTMLButtonElement[] {
  return [...drawn.values()]
    .map(({ button }) => button)
    .filter(({ disabled }) => !disabled);
}
