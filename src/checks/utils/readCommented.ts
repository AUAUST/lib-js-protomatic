import { isNumber, isPlainObject, isString } from "@auaust/toolkit";
import { flatMap, join } from "@auaust/toolkit/array";
import { round } from "@auaust/toolkit/math";

import { propertiesIn } from "#checks/utils/propertiesIn.ts";
import { isElementSource } from "#sources";
import type { CommentedElement } from "#checks/types";
import type { SavedComment } from "#comments";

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

  return {
    name: isString(name) ? name : comment.id,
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
