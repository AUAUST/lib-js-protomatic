import { isError, toNumber } from "@auaust/toolkit";

import { checkEvents } from "#exchange/constants";
import type { PageError } from "#exchange";
import type { PageErrors } from "#page/reading/measures/apis";

const limit = 20;

/**
 * Notes the errors of the page from now on, those before being lost.
 */
export function createPageErrors(): PageErrors {
  let errors: readonly PageError[] = [];

  function add(error: PageError): void {
    errors = [...errors, error].slice(0, limit);
  }

  globalThis.addEventListener(
    "error",
    ({ message, filename, lineno, colno }) => {
      add({
        message,
        address: filename,
        line: lineno,
        column: colno,
      });
    },
  );

  globalThis.addEventListener("unhandledrejection", ({ reason }) => {
    const [, address = "", line = "0", column = "0"] = (
      /(?<address>https?:\/\/\S+?):(?<line>\d+):(?<column>\d+)/u.exec(
        isError(reason) ? (reason.stack ?? "") : "",
      ) ?? []
    );

    add({
      message: `Unhandled rejection: ${String(reason)}`,
      address,
      line: toNumber(line),
      column: toNumber(column),
    });
  });

  globalThis.addEventListener(checkEvents.update, () => {
    errors = [];
  });

  return { all: () => errors };
}
