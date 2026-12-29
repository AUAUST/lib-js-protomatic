import type { Privacy } from "../../../contract/privacy/types/Privacy.ts";
import { readNames } from "./readNames.ts";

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
