import { gap } from "#page/interface/menus/constants";
import { keepInView, readView, type Point } from "#page/interface/placing";

const inset = 5;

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
