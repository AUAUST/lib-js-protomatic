/**
 * The nearest element around it having a box, through the slot showing it.
 */
export function layoutParentOf(element: Element): Element | null {
  const around = element.assignedSlot ?? element.parentNode;

  const parent = around instanceof ShadowRoot ? around.host : around;

  if (!(parent instanceof Element)) {
    return null;
  }

  return getComputedStyle(parent).display === "contents"
    ? layoutParentOf(parent)
    : parent;
}
