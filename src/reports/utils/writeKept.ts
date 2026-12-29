import { writePrivate } from "#privacy";
import { writeLeftOut } from "#states";
import type { LocatedComment } from "#reports/types";

export function writeKept({
  leftOut,
  storageLeftOut,
}: LocatedComment): readonly string[] {
  const without = writeLeftOut(storageLeftOut);

  return [
    ...writePrivate(leftOut),
    ...(without === null ? [] : [`Its step was kept ${without}`]),
  ];
}
