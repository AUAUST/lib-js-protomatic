import type { Judged } from "#exchange/types";

/**
 * Whether a comment as it stands is kept or dropped, `null` when it is neither,
 * as once its author wrote in it since.
 */
export function readJudgement({
  changed = "",
  judgement,
}: Pick<Judged, "changed" | "judgement">): "keep" | "drop" | null {
  return judgement?.changed === changed ? judgement.choice : null;
}
