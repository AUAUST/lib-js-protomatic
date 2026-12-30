import { isError, isString } from "@auaust/toolkit";
import { toMessage } from "@auaust/toolkit/error";

/**
 * Reads what made a call fail, which `fetch` gives as the cause of its error.
 */
export function readFailure(error: unknown): { code: string; message: string } {
  const failure = isError(error) && isError(error.cause) ? error.cause : error;

  return {
    code: isError(failure) && "code" in failure && isString(failure.code)
      ? failure.code
      : "",
    message: toMessage(failure),
  };
}
