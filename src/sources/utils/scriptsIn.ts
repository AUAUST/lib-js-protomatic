import { map } from "@auaust/toolkit/array";

/**
 * The scripts a page names, in order.
 */
export function scriptsIn(page: string): readonly string[] {
  return map(
    [...page.matchAll(/<script\b[^>]*\ssrc\s*=\s*["']([^"']+)["']/gu)],
    ([, address = ""]) => {
      return address;
    },
  );
}
