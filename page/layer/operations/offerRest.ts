import type { Bar } from "#page/features/bar";
import type { LayerHost } from "#page/reading/host";

/**
 * Ends the bar by what sets the layer itself aside.
 */
export function offerRest(bar: Bar, host: LayerHost): void {
  bar.extend({
    actions: () => {
      return [
        ...bar.restActions(),
        {
          id: "off",
          text: "Turn off",
          title: "Hides Protomatic until Alt+Space or a reload",
          run: host.turnOff,
        },
      ];
    },
  });
}
