import { gap } from "#page/interface/menus/constants";
import { keepInView, readView, type Point } from "#page/interface/placing";
import type { MenuPlace } from "#page/interface/menus/types";

export function placeRow(
  box: HTMLElement,
  first: Element | null,
  place: MenuPlace,
): Point {
  const bounds = box.getBoundingClientRect();

  if ("isAtBottom" in place) {
    const { left, bottom, width } = readView();

    return keepInView(
      { x: left + (width - bounds.width) / 2, y: bottom },
      bounds,
    );
  }

  if ("beside" in place) {
    const { top, right, bottom } = place.beside();

    const above = top - bounds.height - gap;

    const isCut = above < readView().top + gap;

    return keepInView(
      { x: right - bounds.width, y: isCut ? bottom + gap : above },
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
