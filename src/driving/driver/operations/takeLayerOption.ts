import { filter, includes, indexOf } from "@auaust/toolkit/array";

import { layerOption, tryOption } from "#driving/driver/constants";

type LayerOption = typeof layerOption | typeof tryOption;

interface TakenParameters {
  /**
   * Those left, for the browser tool.
   */
  parameters: readonly string[];
  /**
   * The one given, `null` when none is.
   */
  option: LayerOption | null;
}

/**
 * Takes the option telling what the pages hold of the layer out of what the
 * browser tool is given, all after `--` being text.
 *
 * @throws {Error} When both are given.
 */
export function takeLayerOption(given: readonly string[]): TakenParameters {
  const end = indexOf(given, "--");

  const options = end === -1 ? given : given.slice(0, end);

  const taken = filter([layerOption, tryOption] as const, (option) => {
    return includes(options, option);
  });

  if (taken.length > 1) {
    throw new Error(
      `${tryOption} and ${layerOption} exclude each other: ${tryOption} tries what the page declares, on its author's server, ${layerOption} the comments themselves, on a server with a folder of its own`,
    );
  }

  const [option = null] = taken;

  return {
    parameters: [
      ...filter(options, (parameter) => parameter !== option),
      ...given.slice(options.length),
    ],
    option,
  };
}
