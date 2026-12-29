import { endsWith } from "@auaust/toolkit/string";

/**
 * The address of `path` under another, whether that one ends with a slash or not.
 */
export function addressIn(address: string, path: string): string {
  return `${address}${endsWith(address, "/") ? "" : "/"}${path}`;
}
