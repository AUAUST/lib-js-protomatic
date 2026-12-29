import { flatMap } from "@auaust/toolkit/array";

import { hostName } from "#page/reading/host";

export function shadowRootsIn(root: ParentNode): readonly ShadowRoot[] {
  return flatMap(
    [...root.querySelectorAll("*")],
    ({ localName, shadowRoot }) => {
      return shadowRoot && localName !== hostName
        ? [shadowRoot, ...shadowRootsIn(shadowRoot)]
        : [];
    },
  );
}
