import { hostName } from "../../host/index.ts";
import { isNamedPrivate, isPrivate } from "../../privacy/index.ts";

const silent = `script, style, template, noscript, ${hostName}`;

function* walk(node: Node): Generator<string> {
  if (node instanceof Text) {
    yield node.data;
  } else if (!(
    node instanceof Element &&
    (node.matches(silent) || isNamedPrivate(node))
  )) {
    const inner = node instanceof Element ? node.shadowRoot : null;

    for (const child of [...(inner?.childNodes ?? []), ...node.childNodes]) {
      yield* walk(child);
    }
  }
}

/**
 * The texts an element shows, shadow roots included, each as one node holds it,
 * those the project keeps private aside.
 */
export function* textsIn(node: Node): Generator<string> {
  if (!isPrivate(node)) {
    yield* walk(node);
  }
}
