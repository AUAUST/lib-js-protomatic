import { includes, toLowerCase } from "@auaust/toolkit/string";

import { statesFolder } from "#records/states/constants";

/**
 * Whether an address asks for the states, in whatever way it is written, as a
 * server gives any file of its cache to who asks.
 */
export function isStateAddress(address: string): boolean {
  try {
    return includes(toLowerCase(decodeURIComponent(address)), statesFolder);
  } catch {
    return false;
  }
}
