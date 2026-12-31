import { filter, flatMap, map } from "@auaust/toolkit/array";

import type { OtherPages } from "#page/features/sharing/apis";
import type { PageMember } from "#page/features/sharing/ports";
import type { PageState } from "#page/features/sharing/types";

interface OtherPage {
  state: PageState;
  /**
   * What it is told to hold here: a comment it saved stays until this page
   * read it from the server.
   */
  held: readonly string[];
  isSilent: boolean;
}

/**
 * `readMember` answers this page, `null` until it joined them.
 */
export function createOtherPages(
  readMember: () => PageMember | null,
): OtherPages {
  const others = new Map<string, OtherPage>();

  function listHeard(): readonly (readonly [string, OtherPage])[] {
    return filter([...others], ([, { isSilent }]) => !isSilent);
  }

  async function take(page: string, state: PageState): Promise<void> {
    const other = others.get(page);

    if (!other) {
      others.set(page, {
        state,
        held: state.held,
        isSilent: false,
      });

      return void readMember()?.onHeld();
    }

    const isChanged = other.state.changes !== state.changes;

    other.state = state;

    if (isChanged) {
      other.held = [...other.held, ...state.held];
      readMember()?.onHeld();

      await readMember()?.reread();
    }

    if (other.state !== state) {
      return;
    }

    other.held = state.held;
    readMember()?.onHeld();
  }

  function mark(page: string, isSilent: boolean): void {
    const other = others.get(page);

    if (!other || other.isSilent === isSilent) {
      return;
    }

    other.isSilent = isSilent;
    readMember()?.onHeld();
  }

  function forget(page: string): boolean {
    const held = others.get(page)?.state.held ?? [];

    others.delete(page);
    readMember()?.onHeld();

    if (held.length > 0) {
      void readMember()?.reread();
    }

    return held.length > 0;
  }

  return {
    isEmpty: () => others.size === 0,
    heard: () => {
      return new Map(
        map(listHeard(), ([page, { state }]) => [page, state] as const),
      );
    },
    held: () => flatMap(listHeard(), ([, { held }]) => held),
    take,
    hear: (page) => void mark(page, false),
    silence: (page) => void mark(page, true),
    forget,
    clear: () => void others.clear(),
  };
}
