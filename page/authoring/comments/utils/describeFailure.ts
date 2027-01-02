import type { Failure } from "#page/authoring/client";

const causes = {
  unreached: "the server was not reached",
  silent: "the server did not answer",
  refused: "the server refused",
} as const;

export function describeFailure(failure: Failure): string {
  return causes[failure];
}
