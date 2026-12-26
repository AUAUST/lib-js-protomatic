import { hostName } from "../../host/index.ts";

export function shadowRootsIn(root: ParentNode): readonly ShadowRoot[] {
  return [...root.querySelectorAll("*")].flatMap(
    ({ localName, shadowRoot }) => {
      return shadowRoot && localName !== hostName
        ? [shadowRoot, ...shadowRootsIn(shadowRoot)]
        : [];
    },
  );
}
