import { filter, map } from "@auaust/toolkit/array";
import { round as toolkitRound } from "@auaust/toolkit/math";
import { fromEntries, keys } from "@auaust/toolkit/object";

import { childrenOf, readText } from "#page/reading/elements";
import { labelOf } from "#page/reading/measures/utils/labelOf.ts";
import { readStyles } from "#page/reading/measures/utils/readStyles.ts";
import type { MeasuredElement, MeasuredPart } from "#exchange";
import type { PassingReader } from "#page/reading/measures/apis";

const mostParts = 40;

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

function round(value: number): number {
  return toolkitRound(value * 10) / 10;
}

export function measureElement(
  element: Element,
  isByPlace: boolean,
  passing: PassingReader,
): MeasuredElement {
  const { x, y, width, height } = element.getBoundingClientRect();

  const styles = readStyles(element);

  const parts: MeasuredPart[] = [];

  for (const [part, pseudo = ""] of partsOf(element)) {
    if (parts.length === mostParts) {
      break;
    }

    const own = readStyles(part, pseudo || undefined);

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
    text: readText(element),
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
    isByPlace,
  };
}
