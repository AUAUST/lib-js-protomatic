import { isArray, isPlainObject, isString } from "@auaust/toolkit";
import { every } from "@auaust/toolkit/array";

import type {
  ElementNames,
  ElementSource,
  MatchedRule,
  StyledElement,
} from "#sources/types";

function areStrings(value: unknown): value is readonly string[] {
  return isArray(value) && every(value, isString);
}

function isRule(value: unknown): value is MatchedRule {
  return (
    isPlainObject(value) &&
    (value.file === null || isString(value.file)) &&
    isString(value.selector) &&
    areStrings(value.conditions) &&
    isPlainObject(value.properties)
  );
}

function isStyled(
  value: unknown,
): value is StyledElement & Record<string, unknown> {
  return (
    isPlainObject(value) &&
    isString(value.label) &&
    isPlainObject(value.box) &&
    isArray(value.rules) &&
    every(value.rules, isRule)
  );
}

function areNames(value: unknown): value is readonly ElementNames[] {
  return (
    isArray(value) &&
    every(value, (names: unknown) => {
      return (
        isPlainObject(names) &&
        isString(names.tag) &&
        isString(names.id) &&
        areStrings(names.classes) &&
        isPlainObject(names.attributes)
      );
    })
  );
}

export function isElementSource(value: unknown): value is ElementSource {
  return (
    isStyled(value) &&
    isString(value.id) &&
    areStrings(value.classes) &&
    areStrings(value.texts) &&
    areStrings(value.unread) &&
    (value.attributes === undefined || isPlainObject(value.attributes)) &&
    (value.around === undefined || areNames(value.around)) &&
    (value.loaded === undefined || areStrings(value.loaded)) &&
    (value.parent === null || isStyled(value.parent))
  );
}
