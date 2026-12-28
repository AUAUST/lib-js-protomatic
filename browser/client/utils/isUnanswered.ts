/**
 * Whether a request failed with no answer, rather than refused by the server.
 */
export function isUnanswered(error: unknown): boolean {
  return error instanceof TypeError || error instanceof DOMException;
}
