import { build } from "#page/interface/dom";

/**
 * Tells what was said in its box, a line each, the last changed in view, with the
 * field written in. Lines already told are left alone, not to be read aloud again.
 */
export function tellExchange(
  box: HTMLElement,
  said: readonly string[],
  root: ShadowRoot,
): void {
  box.hidden = said.length === 0;

  const told = [...box.children];

  for (const line of told.slice(said.length)) {
    line.remove();
  }

  for (const [index, text] of said.entries()) {
    const line = told[index] ?? build("div");

    if (!line.isConnected) {
      box.append(line);
    }

    if (line.textContent === text) {
      continue;
    }

    line.textContent = text;
    line.scrollIntoView({ block: "nearest" });

    if (root.activeElement instanceof HTMLTextAreaElement) {
      root.activeElement.scrollIntoView({ block: "nearest" });
    }
  }
}
