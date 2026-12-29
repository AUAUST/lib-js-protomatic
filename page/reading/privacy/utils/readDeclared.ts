import { readNames } from "#page/reading/privacy/utils/readNames.ts";
import type { Privacy } from "#privacy";

/**
 * Reads what the element of the layer's script names as private.
 */
export function readDeclared({ dataset }: HTMLScriptElement): Privacy {
  return {
    storage: readNames("data-private-storage", dataset.privateStorage),
    elements: readNames("data-private-elements", dataset.privateElements),
    parameters: readNames("data-private-parameters", dataset.privateParameters),
  };
}
