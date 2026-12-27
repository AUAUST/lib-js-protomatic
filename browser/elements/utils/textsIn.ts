import { hostName } from "../../host/index.ts";

const silent = `script, style, template, noscript, ${hostName}`;

/**
 * The texts an element shows, shadow roots included, each as one node holds it.
 */
export function* textsIn(node: Node): Generator<string> {
  if (node instanceof Text) {
    yield node.data;
  } else if (!(node instanceof Element && node.matches(silent))) {
    const inner = node instanceof Element ? node.shadowRoot : null;

    for (const child of [...(inner?.childNodes ?? []), ...node.childNodes]) {
      yield* textsIn(child);
    }
  }
}
