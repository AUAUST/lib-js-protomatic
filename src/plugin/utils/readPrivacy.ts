import type { ProtomaticOptions } from "#plugin/types";
import type { Privacy } from "#privacy";

/**
 * What a project declares as private, nothing where it does not say.
 */
export function readPrivacy({
  privateStorage = [],
  privateElements = [],
  privateParameters = [],
}: Partial<ProtomaticOptions>): Privacy {
  return {
    storage: privateStorage,
    elements: privateElements,
    parameters: privateParameters,
  };
}
