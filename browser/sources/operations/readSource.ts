import type { ElementSource } from "../../../src/sources/types/ElementSource.ts";
import type { StyledElement } from "../../../src/sources/types/StyledElement.ts";
import { ancestorsOf, readLabel, textsIn } from "../../elements/index.ts";
import { layoutParentOf } from "../utils/layoutParentOf.ts";
import { readLoaded } from "../utils/readLoaded.ts";
import { isNamed, readNames } from "../utils/readNames.ts";
import { readBox } from "../utils/readBox.ts";
import { rulesIn, sheetsOf } from "../utils/rulesIn.ts";
import { matchedRules } from "../utils/matchedRules.ts";

const kept = {
  texts: 5,
  length: 200,
  around: 5,
};

/**
 * Those holding every element alike.
 */
const unnamed = new Set(["html", "body"]);

function readTexts(element: Element): readonly string[] {
  const texts: string[] = [];

  for (const piece of textsIn(element)) {
    const text = piece.trim().replaceAll(/\s+/gu, " ").slice(0, kept.length);

    if (text !== "" && texts.push(text) === kept.texts) {
      return texts;
    }
  }

  return texts.length > 0 ? texts : [readLabel(element)].filter(Boolean);
}

function readStyled(element: Element): StyledElement {
  const names = [
    element.id && `#${element.id}`,
    ...[...element.classList].map((name) => `.${name}`),
  ];

  return {
    label: `${element.localName}${names.join("")}`,
    box: readBox(element),
    style: element.getAttribute("style"),
    rules: matchedRules(element),
  };
}

/**
 * Reads the element while it is there, `null` when the page makes it fail,
 * which is logged.
 */
export function readSource(element: Element): ElementSource | null {
  try {
    const parent = layoutParentOf(element);

    const { id, classes, attributes } = readNames(element);

    return {
      ...readStyled(element),
      id,
      classes,
      attributes,
      texts: readTexts(element),
      around: ancestorsOf(element)
        .filter((holder) => !unnamed.has(holder.localName))
        .map(readNames)
        .filter(isNamed)
        .slice(0, kept.around),
      loaded: readLoaded(),
      parent: parent ? readStyled(parent) : null,
      unread: sheetsOf(element)
        .filter((sheet) => rulesIn(sheet) === null)
        .map((sheet) => sheet.href ?? ""),
    };
  } catch (error) {
    console.error("protomatic: the source is missing from a comment", error);

    return null;
  }
}
