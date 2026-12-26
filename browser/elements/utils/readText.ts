import { hostName } from "../../host/index.ts";

const limit = 200;

const silent = `script, style, template, noscript, ${hostName}`;

const described = ["aria-label", "alt", "placeholder", "title"];

function* readWords(node: Node): Generator<string> {
  if (node instanceof Text) {
    yield* node.data.split(/\s+/u).filter(Boolean);
  } else if (!(node instanceof Element && node.matches(silent))) {
    const inner = node instanceof Element ? node.shadowRoot : null;

    for (const child of [...(inner?.childNodes ?? []), ...node.childNodes]) {
      yield* readWords(child);
    }
  }
}

export function readText(element: Element): string {
  let text = "";

  for (const word of readWords(element)) {
    text = text ? `${text} ${word}` : word;

    if (text.length > limit) {
      return `${text.slice(0, limit)}…`;
    }
  }

  return (
    text ||
    described.map((name) => element.getAttribute(name)).find(Boolean) ||
    ""
  );
}
