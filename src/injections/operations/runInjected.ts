import { runInThisContext } from "node:vm";

import { readInjected } from "#injections/operations/readInjected.ts";
import { composeCall } from "#injections/utils/composeCall.ts";

/**
 * Calls here the function a script of a session was built from, as the
 * browser tool does.
 */
export async function runInjected(
  name: string,
  data: object,
  ...given: readonly unknown[]
): Promise<void> {
  const call: (
    ...given: readonly unknown[]
  ) => Promise<void> = runInThisContext(
    composeCall(await readInjected(name), data),
  );

  await call(...given);
}
