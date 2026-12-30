import { layer } from "#tests/constants.ts";

/**
 * The field labelled `name` of the open editor, as an expression run in its page.
 */
export function fieldNamed(name: string): string {
  return `[...${layer}.shadowRoot.querySelectorAll('.editor:not([hidden]) label')].find((label) => label.textContent === '${name}')?.querySelector('textarea')`;
}
