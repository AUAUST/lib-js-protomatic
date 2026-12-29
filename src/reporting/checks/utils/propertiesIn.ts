import { map, toDeduplicated } from "@auaust/toolkit/array";

/**
 * The properties a piece of CSS declares, custom ones aside.
 */
export function propertiesIn(text: string): readonly string[] {
  return toDeduplicated(
    map(
      [...text.matchAll(/(?<![\w-])(?<name>[a-z][a-z-]*)\s*:(?!:)/gu)],
      ({ groups }) => {
        return groups?.name ?? "";
      },
    ),
  );
}
