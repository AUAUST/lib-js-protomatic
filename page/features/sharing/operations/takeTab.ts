const key = "protomatic:page";

/**
 * Makes `page` the one its tab shows, returning the id of the one before: a page
 * that crashed never told the others it closed.
 */
export function takeTab(page: string): string | null {
  const before = sessionStorage.getItem(key);

  sessionStorage.setItem(key, page);

  return before === page ? null : before;
}
