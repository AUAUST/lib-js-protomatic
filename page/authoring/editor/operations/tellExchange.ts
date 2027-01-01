import { build } from "#page/interface/dom";

/**
 * Tells what was said in its box, a line each, the last changed in view. Lines
 * already told are left alone, not to be read aloud again.
 */
export function tellExchange(box: HTMLElement, said: readonly string[]): void {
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
    box.scrollTop = box.scrollHeight;
  }
}
