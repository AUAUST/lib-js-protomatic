/**
 * `crypto.randomUUID` exists in secure contexts only, which a page in
 * development may not be.
 */
export function createId(): string {
  const random = Math.random().toString(36).slice(2, 8);

  return `${Date.now().toString(36)}-${random}`;
}
