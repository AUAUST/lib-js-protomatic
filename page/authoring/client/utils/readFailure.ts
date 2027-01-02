import type { Failure } from "#page/authoring/client/types";

export function readFailure(error: unknown): Failure {
  if (error instanceof TypeError) {
    return "unreached";
  }

  return error instanceof DOMException ? "silent" : "refused";
}
