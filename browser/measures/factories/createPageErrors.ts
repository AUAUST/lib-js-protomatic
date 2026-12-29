import { checkEvents } from "../../../contract/exchange/constants.ts";
import type { PageError } from "../../../contract/exchange/index.ts";
import type { PageErrors } from "../apis/PageErrors.ts";

const limit = 20;

export function createPageErrors(): PageErrors {
  let errors: readonly PageError[] = [];

  function add(error: PageError): void {
    errors = [...errors, error].slice(0, limit);
  }

  window.addEventListener("error", ({ message, filename, lineno, colno }) => {
    add({
      message,
      address: filename,
      line: lineno,
      column: colno,
    });
  });

  window.addEventListener("unhandledrejection", ({ reason }) => {
    const [, address = "", line = "0", column = "0"] = (
      /(?<address>https?:\/\/\S+?):(?<line>\d+):(?<column>\d+)/u.exec(
        reason instanceof Error ? (reason.stack ?? "") : "",
      ) ?? []
    );

    add({
      message: `Unhandled rejection: ${String(reason)}`,
      address,
      line: Number(line),
      column: Number(column),
    });
  });

  window.addEventListener(checkEvents.update, () => {
    errors = [];
  });

  return { all: () => errors };
}
