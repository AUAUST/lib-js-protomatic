import { stripVTControlCharacters } from "node:util";

import { isError, isNumber, isPlainObject, isString } from "@auaust/toolkit";
import { filter, map, some } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";
import { includes, split, trim } from "@auaust/toolkit/string";

import type { EditedFile, EditError } from "#reporting/checks/types";

function linesNaming(
  message: string,
  lines: readonly number[],
  text: string,
): readonly number[] {
  const names = map(
    [...message.matchAll(/["'`](?<name>[^"'`]{2,})["'`]/gu)],
    ({ groups }) => {
      return groups?.name ?? "";
    },
  );

  const held = split(text, "\n");

  return filter(lines, (line) => {
    return some(names, (name) => {
      return includes(held[line - 1], name);
    });
  });
}

function readPlace(
  value: unknown,
): { file: string | null; line: number } | null {
  return isPlainObject(value) && isNumber(value.line)
    ? { file: isString(value.file) ? value.file : null, line: value.line }
    : null;
}

/**
 * Reads what a build tool threw for `file`. Without a line of its own, the edited
 * lines holding what it quotes tell one, or else all those edited.
 */
export function describeFailure(
  failure: unknown,
  file: string | null,
  edited: EditedFile | undefined,
  text: string,
): EditError {
  const thrown = isPlainObject(failure) || isError(failure)
    ? new Map<string, unknown>(entries(failure))
    : new Map<string, unknown>();

  const message = isError(failure)
    ? failure.message
    : String(thrown.get("message") ?? failure);

  const place = readPlace(thrown.get("loc"));

  const lines = edited?.lines ?? [];

  const named = linesNaming(message, lines, text);

  return {
    message: trim(stripVTControlCharacters(message)),
    file: place?.file ?? file,
    lines: place ? [place.line] : named.length > 0 ? named : lines,
  };
}
