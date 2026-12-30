import { startsWith } from "@auaust/toolkit/string";

/**
 * An address as the server names its modules: from its base, and decoded.
 */
export function nameServed(path: string, base: string): string {
  const served = startsWith(path, base) ? path.slice(base.length - 1) : path;

  try {
    return decodeURI(served);
  } catch {
    return served;
  }
}
