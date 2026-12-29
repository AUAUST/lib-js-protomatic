/**
 * The rules of a style sheet, `null` when another origin keeps them.
 */
export function rulesIn(sheet: CSSStyleSheet): CSSRuleList | null {
  try {
    return sheet.cssRules;
  } catch {
    return null;
  }
}
