/**
 * The style sheets applying where an element is, in the order they apply.
 */
export function sheetsOf(element: Element): readonly CSSStyleSheet[] {
  const root = element.getRootNode();

  const scope = root instanceof ShadowRoot ? root : document;

  return [...scope.styleSheets, ...scope.adoptedStyleSheets].filter(
    ({ disabled, media }) => !disabled && matchMedia(media.mediaText).matches,
  );
}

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
