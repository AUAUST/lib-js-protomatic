import { layer } from "#tests/constants.ts";

/**
 * The field of the open editor while it is labelled `name`, or while that is the
 * meaning chosen, as an expression run in its page.
 */
export function fieldNamed(name: string): string {
  return `[...${layer}.shadowRoot.querySelectorAll('.editor:not([hidden]) .composer')].find((composer) => [composer.querySelector('.said span'), composer.querySelector(':checked')?.parentElement].some((told) => told?.textContent === '${name}'))?.querySelector('textarea')`;
}
