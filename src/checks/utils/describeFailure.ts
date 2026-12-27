import { stripVTControlCharacters } from "node:util";

import { isNumber, isPlainObject, isString } from "@auaust/toolkit";

import type { EditedFile, EditError } from "#checks/types";

function linesNaming(
  message: string,
  lines: readonly number[],
  text: string,
): readonly number[] {
  const names = [...message.matchAll(/["'`](?<name>[^"'`]{2,})["'`]/gu)].map(
    ({ groups }) => {
      return groups?.name ?? "";
    },
  );

  const held = text.split("\n");

  return lines.filter((line) => {
    return names.some((name) => {
      return held[line - 1]?.includes(name);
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
  const thrown = isPlainObject(failure) || failure instanceof Error
    ? new Map<string, unknown>(Object.entries(failure))
    : new Map<string, unknown>();

  const message = failure instanceof Error
    ? failure.message
    : String(thrown.get("message") ?? failure);

  const place = readPlace(thrown.get("loc"));

  const lines = edited?.lines ?? [];

  const named = linesNaming(message, lines, text);

  return {
    message: stripVTControlCharacters(message).trim(),
    file: place?.file ?? file,
    lines: place ? [place.line] : named.length > 0 ? named : lines,
  };
}
