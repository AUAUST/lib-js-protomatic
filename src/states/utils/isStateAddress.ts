import { statesFolder } from "#states/constants";

/**
 * Whether an address asks for the states, in whatever way it is written, as a
 * server gives any file of its cache to who asks.
 */
export function isStateAddress(address: string): boolean {
  try {
    return decodeURIComponent(address).toLowerCase().includes(statesFolder);
  } catch {
    return false;
  }
}
