import { filter, find, join, map, some } from "@auaust/toolkit/array";

import type { BarExtension } from "#page/features/bar/ports";
import type { BarStatus } from "#page/features/bar/types";

/**
 * What the extensions tell, as one status.
 */
export function mergeStatuses(
  extensions: readonly BarExtension[],
): BarStatus | null {
  const statuses = filter(
    map(extensions, ({ status }) => {
      return status?.() ?? null;
    }),
    (status) => status !== null,
  );

  const sign = find(statuses, (status) => status.sign !== undefined)?.sign;

  return statuses.length === 0
    ? null
    : {
        text: join(
          map(statuses, ({ text }) => text),
          ", ",
        ),
        isAlert: some(statuses, ({ isAlert }) => isAlert),
        ...(sign !== undefined && { sign }),
      };
}
