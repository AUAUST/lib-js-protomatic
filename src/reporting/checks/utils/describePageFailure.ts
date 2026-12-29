import { isError, isString, toNumber } from "@auaust/toolkit";
import { filter } from "@auaust/toolkit/array";
import { includes, split, startsWith } from "@auaust/toolkit/string";

import { styleTextsIn } from "#project/sources";
import { describeFailure } from "#reporting/checks/utils/describeFailure.ts";
import type { EditedFile, EditError } from "#reporting/checks/types";

/**
 * Reads what a build tool threw for a page, one of its `<style>` elements having
 * lines of its own, told from where it starts.
 */
export function describePageFailure(
  failure: unknown,
  file: string,
  edited: EditedFile | undefined,
  text: string,
): EditError {
  const id = isError(failure) && "id" in failure ? failure.id : null;

  const query = isString(id) ? (split(id, "?")[1] ?? "") : "";

  if (!startsWith(query, "html-proxy")) {
    return describeFailure(failure, file, edited, text);
  }

  const {
    message,
    lines: [line],
  } = describeFailure(failure, file, undefined, text);

  const index = /&index=(?<index>\d+)\.css$/u.exec(query)?.groups?.index;

  // @debt a plugin rewriting the page before Vite reads it shifts the line told
  const style = includes(query, "style-attr")
    ? undefined
    : filter(styleTextsIn(file, text), (held) => held.text !== "")[
        toNumber(index)
      ];

  return {
    message,
    file,
    lines: style && line !== undefined
      ? [style.first + line - 1]
      : (edited?.lines ?? []),
  };
}
