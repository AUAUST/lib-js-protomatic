import { find, first, map } from "@auaust/toolkit/array";

import { readVariant } from "#page/authoring/visits";
import { variantParameter } from "#page/authoring/visits/constants";
import type { Variant } from "#exchange";
import type { Switcher } from "#page/features/trying/apis";

function nameInAddress(name: string): void {
  const address = new URL(location.href);

  address.searchParams.set(variantParameter, name);
  history.replaceState(history.state, "", address);
}

export function createVariantSwitcher(): Switcher {
  let told: string | null = null;

  /**
   * A page moving on by script may have dropped it from the address.
   */
  function readShown(): Variant | null {
    const variants = globalThis.protomatic?.variants ?? [];

    return (
      readVariant() ??
      find(variants, ({ name }) => name === told) ??
      first(variants) ??
      null
    );
  }

  function refresh(): void {
    const shown = readShown();

    if (shown && readVariant() === null) {
      nameInAddress(shown.name);
    }

    if ((shown?.name ?? null) === told) {
      return;
    }

    told = shown?.name ?? null;

    if (shown) {
      queueMicrotask(() => {
        globalThis.protomatic?.applyVariant?.(shown);
      });
    }
  }

  return {
    refresh,
    actions() {
      const shown = readShown();

      return shown
        ? [
            {
              id: "variant",
              text: `Variant: ${shown.name}`,
              title: shown.principle,
              actions: () => {
                return map(
                  globalThis.protomatic?.variants ?? [],
                  ({ name, principle }) => {
                    return {
                      id: name,
                      text: `${name}: ${principle}`,
                      isChosen: name === shown.name,
                      run() {
                        nameInAddress(name);
                        refresh();
                      },
                    };
                  },
                );
              },
            },
          ]
        : [];
    },
  };
}
