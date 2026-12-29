import { find, first, map, some } from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";

import { readVariant } from "#page/authoring/visits";
import { variantParameter } from "#page/authoring/visits/constants";
import type { Variant } from "#exchange";
import type { VariantSwitcher } from "#page/features/trying/apis";

function nameInAddress(name: string): void {
  const address = new URL(location.href);

  address.searchParams.set(variantParameter, name);
  history.replaceState(history.state, "", address);
}

export function createVariantSwitcher(onShow: () => void): VariantSwitcher {
  let told: string | null = null;

  let drawn: Promise<void> = toPromise(undefined);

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

    onShow();

    if (shown) {
      drawn = toPromise(undefined)
        .then(async () => {
          await globalThis.protomatic?.applyVariant?.(shown);
        })
        .catch(reportError)
        .then(onShow);
    }
  }

  function show(name: string): Promise<void> {
    const variants = globalThis.protomatic?.variants ?? [];

    if (some(variants, (variant) => variant.name === name)) {
      nameInAddress(name);
      refresh();
    }

    return drawn;
  }

  return {
    refresh,
    show,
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
                      run: () => void show(name),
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
