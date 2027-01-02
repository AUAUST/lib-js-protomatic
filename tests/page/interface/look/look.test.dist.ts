import { expect, test } from "vitest";

import { editor, foot, layer, shopPage } from "#tests/constants.ts";
import { buttonNamed } from "#tests/helpers/buttonNamed.ts";
import { holdPhone } from "#tests/helpers/holdPhone.ts";
import { meaningNamed } from "#tests/helpers/meaningNamed.ts";
import { useShop } from "#tests/helpers/useShop.ts";

const shop = useShop();

/**
 * The buttons of a part a finger does not reach whole: those under 44px high, or
 * whose edges another one or nothing takes, as an expression run in the page.
 */
function unreached(part: string): string {
  return `(() => {
    const root = ${layer}.shadowRoot;
    const reach = (button) => {
      const box = button.getBoundingClientRect();
      const room = getComputedStyle(button, "::after");
      return {
        top: box.top + parseFloat(room.top),
        right: box.right - parseFloat(room.right),
        bottom: box.bottom - parseFloat(room.bottom),
        left: box.left + parseFloat(room.left),
      };
    };
    const holder = (x, y) => root.elementFromPoint(x, y)?.closest("button, .button");
    const shown = [...${part}.querySelectorAll("button, label.button")].filter((button) => {
      const { top, right, bottom, left } = button.getBoundingClientRect();
      return holder((left + right) / 2, (top + bottom) / 2) === button;
    });
    if (shown.length === 0) throw new Error("No button shown");
    return shown.filter((button) => {
      const { top, right, bottom, left } = reach(button);
      const x = (left + right) / 2;
      const y = (top + bottom) / 2;
      const edges = [[x, top + 1], [right - 1, y], [x, bottom - 1], [left + 1, y]];
      return bottom - top < 43.9 || edges.some(([x, y]) => holder(x, y) !== button);
    }).map((button) => button.ariaLabel ?? button.textContent);
  })()`;
}

test("by touch, every button of the bar, the panel, the list and the card is pressed over 44px, none over another", async () => {
  await shop.restart({
    page: shopPage.replace(
      "window.reached = [];",
      `window.reached = [];
      window.protomatic = { personas: [{ name: "Vera", story: "Buys tea" }] };`,
    ),
  });

  const reached = async (part: string) => {
    await expect.poll(() => shop.page.evaluate(unreached(part))).toEqual([]);
  };

  const shown = (part: string) => {
    return `${layer}.shadowRoot.querySelector('${part}:not([hidden])')`;
  };

  await shop.open(shop.project.address);

  await shop.comment("document.querySelector('h1')", "Larger");

  await shop.page.press("Escape");

  await shop.send();

  const [{ id }] = await shop.readComments();

  await shop.answer([id]);

  await holdPhone(shop.page);

  await expect
    .poll(() => shop.page.evaluate(`${buttonNamed("Review 1")} !== undefined`))
    .toBe(true);

  await reached(shown(".story"));

  await reached(shown(".menu.row"));

  await shop.page.tap(buttonNamed("Page"));

  await shop.page.call("Input.insertText", { text: "Larger" });

  await reached(editor);

  await shop.page.tap(meaningNamed("Bad"));

  await reached(editor);

  await shop.page.tap(foot);

  await shop.openBar();

  await shop.page.tap(buttonNamed("Review 1"));

  await reached(shown(".list"));

  await shop.page.tap(`${shown(".list")}.querySelector(".entry")`);

  await reached(editor);

  await shop.page.tap(buttonNamed("Delete"));

  await reached(editor);
});

test("the foot of a panel closes it while nothing is written, then saves", async () => {
  await shop.open(shop.project.address);

  await shop.choose("On Protomatic");

  expect(await shop.page.evaluate(`${foot}.textContent`)).toBe("Close");

  await shop.page.call("Input.insertText", { text: "Calm" });

  expect(await shop.page.evaluate(`${foot}.textContent`)).toBe("Save");

  await shop.page.click(foot);

  expect(await shop.page.evaluate(editor)).toBeNull();
});
