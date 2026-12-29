import { filter, join, map } from "@auaust/toolkit/array";
import { trim } from "@auaust/toolkit/string";

import { ancestorsOf, readLabel, textsIn } from "#page/reading/elements";
import { readNames } from "#page/reading/sources/operations/readNames.ts";
import { isNamed } from "#page/reading/sources/utils/isNamed.ts";
import { layoutParentOf } from "#page/reading/sources/utils/layoutParentOf.ts";
import { matchedRules } from "#page/reading/sources/utils/matchedRules.ts";
import { readBox } from "#page/reading/sources/utils/readBox.ts";
import { rulesIn } from "#page/reading/sources/utils/rulesIn.ts";
import { sheetsOf } from "#page/reading/sources/utils/sheetsOf.ts";
import type { ElementSource, StyledElement } from "#notes";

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
    const text = trim(piece).replaceAll(/\s+/gu, " ").slice(0, kept.length);

    if (text !== "") {
      texts.push(text);
    }

    if (texts.length === kept.texts) {
      return texts;
    }
  }

  return texts.length > 0 ? texts : filter([readLabel(element)], Boolean);
}

function readStyled(element: Element): StyledElement {
  const names = [
    element.id && `#${element.id}`,
    ...map([...element.classList], (name) => `.${name}`),
  ];

  return {
    label: `${element.localName}${join(names, "")}`,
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
      around: filter(
        map(
          filter(ancestorsOf(element), (holder) => {
            return !unnamed.has(holder.localName);
          }),
          readNames,
        ),
        isNamed,
      ).slice(0, kept.around),
      parent: parent ? readStyled(parent) : null,
      unread: map(
        filter(sheetsOf(element), (sheet) => {
          return rulesIn(sheet) === null;
        }),
        (sheet) => {
          return sheet.href ?? "";
        },
      ),
    };
  } catch (error) {
    console.error("protomatic: the source is missing from a comment", error);

    return null;
  }
}
