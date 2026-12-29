import { filter, includes, indexOf } from "@auaust/toolkit/array";

import { layerOption } from "#driving/driver/constants";

interface TakenParameters {
  /**
   * Those left, for the browser tool.
   */
  parameters: readonly string[];
  hasLayer: boolean;
}

/**
 * Takes the option asking for the layer out of what the browser tool is given,
 * all after `--` being text.
 */
export function takeLayerOption(given: readonly string[]): TakenParameters {
  const end = indexOf(given, "--");

  const options = end === -1 ? given : given.slice(0, end);

  return {
    parameters: [
      ...filter(options, (parameter) => parameter !== layerOption),
      ...given.slice(options.length),
    ],
    hasLayer: includes(options, layerOption),
  };
}
