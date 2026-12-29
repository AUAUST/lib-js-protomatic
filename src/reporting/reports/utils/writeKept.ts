import { writePrivate } from "#privacy";
import { writeLeftOut } from "#records/states";
import type { LocatedComment } from "#reporting/reports/types";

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
