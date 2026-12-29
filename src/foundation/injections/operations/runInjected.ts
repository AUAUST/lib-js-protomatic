import { runInThisContext } from "node:vm";

import { composeCall } from "#foundation/injections/operations/composeCall.ts";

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
  ) => Promise<void> = runInThisContext(await composeCall(name, data));

  await call(...given);
}
