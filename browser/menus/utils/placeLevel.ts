import { keepInView, readView, type Point } from "../../placing/index.ts";
import type { MenuPlace } from "../types/MenuPlace.ts";

const gap = 8;

const inset = 5;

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

/**
 * Hangs a menu under the entry of a row, or beside the one of another menu.
 */
export function placeNested(
  box: HTMLElement,
  opener: Element,
  isInRow: boolean,
): Point {
  const { width, height } = box.getBoundingClientRect();

  const { left, right, top, bottom } = opener.getBoundingClientRect();

  const view = readView();

  const place = isInRow
    ? {
        x: left - inset,
        y: bottom + gap + height > view.height
          ? top - height - gap
          : bottom + gap,
      }
    : {
        x: right + inset + width > view.width
          ? left - width - inset
          : right + inset,
        y: top - inset,
      };

  return keepInView(place, { width, height });
}
