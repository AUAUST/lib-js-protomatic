/**
 * Whether a key pressed in the panel closes it.
 */
export function isLeaving({ key, metaKey, ctrlKey }: KeyboardEvent): boolean {
  return key === "Escape" || (key === "Enter" && (metaKey || ctrlKey));
}
