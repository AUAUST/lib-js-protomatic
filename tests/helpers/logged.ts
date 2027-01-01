import { layer } from "#tests/constants.ts";

/**
 * All said in the log of the open editor, a line each, its meaning before its
 * words, as an expression run in its page.
 */
export const logged = `[...${layer}.shadowRoot.querySelectorAll('.editor:not([hidden]) .line > span')].map((line) => [...line.childNodes].map((part) => part.textContent).filter(Boolean).join(': '))`;
