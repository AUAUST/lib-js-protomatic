import { json } from "node:stream/consumers";
import type { IncomingMessage } from "node:http";

import { isPlainObject, isString } from "@auaust/toolkit";

/**
 * Where the author sends from, `null` when the page tells none, as those holding
 * an earlier layer: a Send is taken all the same.
 */
export async function readAddress(
  request: IncomingMessage,
): Promise<string | null> {
  const body = await json(request).catch(() => null);

  return isPlainObject(body) && isString(body.address) ? body.address : null;
}
