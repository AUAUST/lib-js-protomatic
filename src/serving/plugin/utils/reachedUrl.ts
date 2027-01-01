import type { ResolvedServerUrls } from "vite";

/**
 * The hosts a server listens on every address of its machine by.
 */
const everywhere = new Set<unknown>([true, "0.0.0.0", "::"]);

/**
 * The address of a server its own machine reaches, `null` when it tells none.
 * Vite counts as local each name of its certificate, listened on or not: one
 * bound to a host of its own answers there alone, the only one of its network.
 */
export function reachedUrl(
  urls: ResolvedServerUrls | null,
  host: string | boolean | undefined,
): string | null {
  const local = urls?.local[0];

  const network = urls?.network[0];

  return (
    (everywhere.has(host) ? (local ?? network) : (network ?? local)) ?? null
  );
}
