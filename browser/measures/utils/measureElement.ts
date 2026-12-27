import type { MeasuredElement } from "../../../src/checks/types/MeasuredElement.ts";
import type { MeasuredPart } from "../../../src/checks/types/MeasuredPart.ts";
import { childrenOf, readText } from "../../elements/index.ts";
import { labelOf } from "./labelOf.ts";
import type { PassingReader } from "../apis/PassingReader.ts";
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

    const names = Object.keys({ ...styles, ...own });

    parts.push({
      label: `${labelOf(part)}${pseudo}`,
      styles: Object.fromEntries(
        names
          .filter((name) => styles[name] !== own[name])
          .map((name) => [name, own[name] ?? ""]),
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
