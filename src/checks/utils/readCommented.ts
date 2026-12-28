import { isNumber, isPlainObject, isString } from "@auaust/toolkit";
import { flatMap, join } from "@auaust/toolkit/array";
import { round } from "@auaust/toolkit/math";

import { propertiesIn } from "#checks/utils/propertiesIn.ts";
import { isOnWholePage, type SavedComment } from "#comments";
import { wholePage } from "#comments/constants";
import { isElementSource } from "#sources";
import type { CommentedElement } from "#checks/types";

function fieldsOf(value: unknown): Readonly<Record<string, unknown>> {
  return isPlainObject(value) ? value : {};
}

/**
 * Reads what a comment tells of its element, its box placed in the page by how
 * far that was scrolled.
 */
export function readCommented(comment: SavedComment): CommentedElement {
  const { element, scroll, window, source } = fieldsOf(comment);

  const { name, text } = fieldsOf(element);

  const { x, y } = fieldsOf(scroll);

  const { width } = fieldsOf(window);

  const styled = isElementSource(source) ? source : null;

  const isWholePage = isOnWholePage(comment);

  const fallback = isWholePage ? wholePage : comment.id;

  return {
    name: isString(name) ? name : fallback,
    isWholePage,
    text: isString(text) ? text : null,
    box: styled && isNumber(x) && isNumber(y)
      ? {
          ...styled.box,
          x: round((styled.box.x + x) * 10) / 10,
          y: round((styled.box.y + y) * 10) / 10,
        }
      : null,
    window: isNumber(width) ? width : null,
    properties: propertiesIn(
      join(
        flatMap(styled?.rules ?? [], ({ declarations }) => declarations),
        ";",
      ),
    ),
  };
}
