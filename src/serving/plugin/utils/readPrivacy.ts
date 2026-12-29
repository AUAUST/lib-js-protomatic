import type { Privacy } from "#privacy";
import type { ProtomaticOptions } from "#serving/plugin/types";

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
