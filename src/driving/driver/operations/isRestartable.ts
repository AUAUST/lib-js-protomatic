import { isArray, isPlainObject } from "@auaust/toolkit";
import { some } from "@auaust/toolkit/array";

import { runBrowser } from "#driving/driver/operations/runBrowser.ts";

/**
 * Whether a session is open and holds nothing but what was done in it, neither
 * a browser it was attached to nor a profile kept for later.
 */
export async function isRestartable(
  session: string | undefined,
): Promise<boolean> {
  const listed: unknown = JSON.parse(await runBrowser(["list", "--json"]));

  const name = session || process.env.PLAYWRIGHT_CLI_SESSION || "default";

  const sessions = isPlainObject(listed) && isArray(listed.browsers)
    ? listed.browsers
    : [];

  return some(sessions, (entry: unknown) => {
    return (
      isPlainObject(entry) &&
      entry.name === name &&
      entry.status === "open" &&
      entry.compatible === true &&
      entry.attached === false &&
      entry.persistent === false
    );
  });
}
