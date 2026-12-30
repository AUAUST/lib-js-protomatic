import { layer } from "#tests/constants.ts";

/**
 * The button of the layer named `name`, as an expression run in its page.
 */
export function buttonNamed(name: string): string {
  return `[...${layer}.shadowRoot.querySelectorAll('button, a')].find((button) => (button.ariaLabel ?? button.firstChild.data) === '${name}')`;
}
