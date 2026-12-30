/**
 * Calls the handler each time the part of the page seen changes, by its window,
 * a pinch or a move of what a pinch enlarged, until the answer is called.
 */
export function followView(handler: () => void): () => void {
  const ending = new AbortController();

  const { signal } = ending;

  window.addEventListener("resize", handler, { signal });

  for (const type of ["resize", "scroll"]) {
    globalThis.visualViewport?.addEventListener(type, handler, { signal });
  }

  return () => void ending.abort();
}
