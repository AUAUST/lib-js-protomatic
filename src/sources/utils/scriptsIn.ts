/**
 * The scripts a page names, in order.
 */
export function scriptsIn(page: string): readonly string[] {
  return [...page.matchAll(/<script\b[^>]*\ssrc\s*=\s*["']([^"']+)["']/gu)].map(
    ([, address = ""]) => address,
  );
}
