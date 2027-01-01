import type { Answer, GivenAnswer } from "#exchange";

/**
 * The answer given after another, keeping those before it that told something.
 */
export function replaceAnswer(
  former: Answer | undefined,
  given: GivenAnswer,
): Answer {
  if (!former) {
    return given;
  }

  const { earlier = [], ...last } = former;

  const kept = last.note === "" && last.edit === undefined
    ? earlier
    : [...earlier, last];

  return kept.length === 0 ? given : { ...given, earlier: kept };
}
