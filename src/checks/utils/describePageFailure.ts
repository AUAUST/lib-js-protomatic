import { isString } from "@auaust/toolkit";

import { describeFailure } from "#checks/utils/describeFailure.ts";
import { styleTextsIn } from "#sources";
import type { EditedFile, EditError } from "#checks/types";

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
  const id = failure instanceof Error && "id" in failure ? failure.id : null;

  const query = isString(id) ? (id.split("?")[1] ?? "") : "";

  if (!query.startsWith("html-proxy")) {
    return describeFailure(failure, file, edited, text);
  }

  const {
    message,
    lines: [line],
  } = describeFailure(failure, file, undefined, text);

  const index = /&index=(?<index>\d+)\.css$/u.exec(query)?.groups?.index;

  // @debt a plugin rewriting the page before Vite reads it shifts the line told
  const style = query.includes("style-attr")
    ? undefined
    : styleTextsIn(file, text).filter((held) => held.text !== "")[
        Number(index)
      ];

  return {
    message,
    file,
    lines: style && line !== undefined
      ? [style.first + line - 1]
      : (edited?.lines ?? []),
  };
}
