/**
 * What a rule asks of the page, `null` when the page does not meet it, that of
 * a container aside, which each element answers for itself.
 */
export function readCondition(rule: CSSConditionRule): string | null {
  const { conditionText } = rule;

  if (rule instanceof CSSMediaRule) {
    return matchMedia(conditionText).matches ? `@media ${conditionText}` : null;
  }

  if (rule instanceof CSSSupportsRule) {
    return CSS.supports(conditionText) ? `@supports ${conditionText}` : null;
  }

  return rule instanceof CSSContainerRule
    ? `@container ${conditionText}`
    : null;
}
