import { layer } from "#tests/constants.ts";

/**
 * The meaning offered as `name` in the open editor, as an expression
 * run in its page.
 */
export function meaningNamed(name: string): string {
  return `[...${layer}.shadowRoot.querySelectorAll('.editor:not([hidden]) .meanings label')].find((label) => label.textContent === '${name}')`;
}
