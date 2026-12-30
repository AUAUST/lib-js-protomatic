import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { expect, vi } from "vitest";

import { bar, handle, outcome, status } from "#tests/constants.ts";
import { buttonNamed } from "#tests/helpers/buttonNamed.ts";
import type { openBrowser } from "#tests/helpers/openBrowser.ts";

type Browser = Awaited<ReturnType<typeof openBrowser>>;

/**
 * What an author does in the page `getPage` tells, their comments saved in the
 * folder `getFolder` tells.
 */
export function createGestures(
  getPage: () => Awaited<ReturnType<Browser["openPage"]>>,
  getFolder: () => string,
) {
  async function openBar(): Promise<void> {
    if (await getPage().evaluate(`${buttonNamed("Pick")} === undefined`)) {
      await getPage().click(handle);
    }
  }

  /**
   * Presses what the bar holds under "⋯".
   */
  async function choose(name: string): Promise<void> {
    await openBar();

    await getPage().point(buttonNamed("More"));

    await getPage().click(buttonNamed(name));
  }

  async function pick(): Promise<void> {
    await openBar();

    await getPage().click(buttonNamed("Pick"));
  }

  async function toggleList(): Promise<void> {
    await choose(await getPage().evaluate(status));
  }

  async function comment(element: string, text: string): Promise<void> {
    await pick();

    await getPage().click(element);

    await getPage().click(buttonNamed("Comment"));

    await getPage().call("Input.insertText", { text });
  }

  /**
   * Rolls the wheel by `deltaY`, `at` being when, in milliseconds.
   */
  async function roll(
    place: { x: number; y: number },
    deltaY: number,
    { alt = false, at }: { alt?: boolean; at: number },
  ): Promise<void> {
    await getPage().call("Input.dispatchMouseEvent", {
      type: "mouseWheel",
      ...place,
      deltaX: 0,
      deltaY,
      modifiers: alt ? 1 : 0,
      timestamp: at / 1000,
    });
  }

  async function redraw(names: readonly string[]): Promise<void> {
    await getPage().evaluate(`draw(${JSON.stringify(names)})`);
  }

  async function reload(): Promise<void> {
    await getPage().evaluate("window.isLeaving = true");

    await getPage().call("Page.reload");

    await vi.waitFor(async () => {
      expect(
        await getPage().evaluate(
          "document.readyState === 'complete' && !window.isLeaving",
        ),
      ).toBe(true);
    });
  }

  async function open(address: string): Promise<void> {
    await getPage().call("Page.navigate", { url: address });

    await vi.waitFor(async () => {
      expect(await getPage().evaluate("document.readyState")).toBe("complete");

      expect(await getPage().evaluate(status)).toBe("0 comments");
    });
  }

  async function send(): Promise<void> {
    await openBar();

    await getPage().click(
      `[...${bar}.querySelectorAll("button")].find((button) => button.textContent.startsWith("Send "))`,
    );

    await vi.waitFor(async () => {
      expect(await getPage().evaluate(outcome)).toMatch(
        /^✓ Sent at .+ saved$/u,
      );
    });

    expect(
      JSON.parse(await readFile(join(getFolder(), "sent.json"), "utf-8")),
    ).toHaveProperty("at");
  }

  return {
    openBar,
    choose,
    pick,
    toggleList,
    comment,
    roll,
    redraw,
    reload,
    open,
    send,
  };
}
