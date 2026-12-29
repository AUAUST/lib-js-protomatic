import { gap } from "#page/menus/constants";
import { keepInView, type Point } from "#page/placing";
import type { MenuPlace } from "#page/menus/types";

export function placeRow(
  box: HTMLElement,
  first: Element | null,
  place: MenuPlace,
): Point {
  const bounds = box.getBoundingClientRect();

  if ("beside" in place) {
    const { top, right, bottom } = place.beside();

    const above = top - bounds.height - gap;

    return keepInView(
      { x: right - bounds.width, y: above < gap ? bottom + gap : above },
      bounds,
    );
  }

  const { x, y, width, height } = (first ?? box).getBoundingClientRect();

  return keepInView(
    {
      x: place.under.x - (x + width / 2 - bounds.x),
      y: place.under.y - (y + height / 2 - bounds.y),
    },
    bounds,
  );
}
