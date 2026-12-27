import type { MeasuredElement } from "../../../src/checks/types/MeasuredElement.ts";
import type { MeasuredPart } from "../../../src/checks/types/MeasuredPart.ts";
import { childrenOf, readText } from "../../elements/index.ts";
import { labelOf } from "./labelOf.ts";
import { readStyles } from "./readStyles.ts";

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
  return Math.round(value * 10) / 10;
}

export function measureElement(
  element: Element,
  isByPlace: boolean,
): MeasuredElement {
  const { x, y, width, height } = element.getBoundingClientRect();

  const styles = readStyles(element);

  const parts: MeasuredPart[] = [];

  for (const [part, pseudo = ""] of partsOf(element)) {
    if (parts.length === mostParts) {
      break;
    }

    const own = Object.entries(readStyles(part, pseudo || undefined));

    parts.push({
      label: `${labelOf(part)}${pseudo}`,
      styles: Object.fromEntries(
        own.filter(([name, value]) => styles[name] !== value),
      ),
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
    parts,
    isByPlace,
  };
}
