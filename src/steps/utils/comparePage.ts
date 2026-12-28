import type { Reached } from "#steps/types";

function pageOf(address: string): string {
  const { origin, pathname } = new URL(address);

  return `${origin}${pathname.replace(/\/$/u, "")}`;
}

/**
 * Tells the page asked for from another document, and from its own address
 * rewritten by its scripts.
 */
export function comparePage(
  asked: string,
  { loadedFrom, address }: Reached,
): "same" | "rewritten" | "other" {
  const page = pageOf(asked);

  if (pageOf(loadedFrom) !== page) {
    return "other";
  }

  return pageOf(address) === page ? "same" : "rewritten";
}
