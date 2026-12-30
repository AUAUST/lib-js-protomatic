import { filter, map } from "@auaust/toolkit/array";
import { round as toolkitRound } from "@auaust/toolkit/math";
import { fromEntries, keys } from "@auaust/toolkit/object";

import { childrenOf, parentOf, readText } from "#page/reading/elements";
import { labelOf } from "#page/reading/measures/utils/labelOf.ts";
import { readStyles } from "#page/reading/measures/utils/readStyles.ts";
import type { MeasuredElement, MeasuredPart } from "#exchange";
import type { PassingReader } from "#page/reading/measures/apis";

const mostParts = 40;

const longestText = 20_000;

function* partsOf(element: Element): Generator<[Element, string?]> {
  for (const pseudo of ["::before", "::after"]) {
    if (getComputedStyle(element, pseudo).content !== "none") {
      yield [element, pseudo];
    }
  }

  for (const child of childrenOf(element)) {
    yield [child];

    yield* partsOf(child);
  }
}

/**
 * What a part shows that its styles do not tell: its size and its place in what
 * holds it, and the image it draws.
 */
function readDrawn(
  part: Element,
  pseudo: string,
): Readonly<Record<string, string>> {
  if (pseudo !== "") {
    const { width, height, left, top } = getComputedStyle(part, pseudo);

    return { size: `${width} × ${height}`, place: `${left},${top}` };
  }

  const { x, y, width, height } = part.getBoundingClientRect();

  const holder = parentOf(part)?.getBoundingClientRect();

  return {
    size: `${round(width)}×${round(height)}`,
    place: `${round(x - (holder?.x ?? 0))},${round(y - (holder?.y ?? 0))}`,
    ...readImage(part),
  };
}

function readImage(element: Element): Readonly<Record<string, string>> {
  return element instanceof HTMLImageElement
    ? { image: element.currentSrc }
    : {};
}

function round(value: number): number {
  return toolkitRound(value * 10) / 10;
}

export function measureElement(
  element: Element,
  isByPlace: boolean,
  passing: PassingReader,
): MeasuredElement {
  const { x, y, width, height } = element.getBoundingClientRect();

  const styles = { ...readStyles(element), ...readImage(element) };

  const parts: MeasuredPart[] = [];

  let unread = 0;

  for (const [part, pseudo = ""] of partsOf(element)) {
    if (parts.length === mostParts) {
      unread += 1;

      continue;
    }

    const own = {
      ...readStyles(part, pseudo || undefined),
      ...readDrawn(part, pseudo),
    };

    const names = keys({ ...styles, ...own });

    parts.push({
      label: `${labelOf(part)}${pseudo}`,
      styles: fromEntries(
        map(
          filter(names, (name) => styles[name] !== own[name]),
          (name) => {
            return [name, own[name] ?? ""];
          },
        ),
      ),
      passing: passing.read(part, pseudo),
      isFocused: pseudo === "" && part.matches(":focus-visible"),
    });
  }

  return {
    label: labelOf(element),
    text: readText(element, longestText),
    box: {
      x: round(x + scrollX),
      y: round(y + scrollY),
      width: round(width),
      height: round(height),
    },
    styles,
    passing: passing.read(element, ""),
    isFocused: element.matches(":focus-visible"),
    parts,
    unread,
    isByPlace,
  };
}
