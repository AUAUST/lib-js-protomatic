import { expect, test, vi } from "vitest";

import { draft, foot, handle, layer } from "#tests/constants.ts";
import { buttonNamed } from "#tests/helpers/buttonNamed.ts";
import { fieldNamed } from "#tests/helpers/fieldNamed.ts";
import { holdPhone } from "#tests/helpers/holdPhone.ts";
import { meaningNamed } from "#tests/helpers/meaningNamed.ts";
import { said } from "#tests/helpers/said.ts";
import { useShop } from "#tests/helpers/useShop.ts";

const shop = useShop();

const phone = { width: 393, height: 695 };

const isWriting = `${layer}.shadowRoot.activeElement === ${fieldNamed("Comment")}`;

const placed = `${layer}.shadowRoot.querySelector('.outline.placed .words')?.textContent`;

/**
 * Picks an element by touch, `text` being written in the bar before.
 */
async function pickByTouch(element: string, text = ""): Promise<void> {
  await shop.page.tap(handle);

  if (text !== "") {
    await shop.page.tap(draft);

    await shop.page.call("Input.insertText", { text });
  }

  await shop.page.tap(buttonNamed("Pick"));

  await shop.page.tap(element);

  await shop.page.tap(element);
}

test("on a phone, a text written before the pick is placed in the panel, beside what the comment says", async () => {
  await holdPhone(shop.page, phone);

  await shop.open(shop.project.address);

  await pickByTouch("document.querySelector('h1')", "Larger");

  expect(await shop.page.evaluate(`${fieldNamed("Comment")}.value`)).toBe(
    "Larger",
  );

  expect(await shop.page.evaluate(placed)).toBe("Larger");

  expect(await shop.page.evaluate(isWriting)).toBe(false);

  await shop.page.tap(buttonNamed("Save"));

  await pickByTouch("document.querySelector('h1')", "Cramped");

  await shop.page.tap(meaningNamed("Bad"));

  await shop.page.tap(meaningNamed("Spacing"));

  await shop.page.tap(buttonNamed("Save"));

  await vi.waitFor(async () => {
    expect(await shop.readComments()).toMatchObject([
      {
        entries: [
          said("Confident", "Larger"),
          { tag: ["Bad", "Spacing"], text: "Cramped" },
        ],
      },
    ]);
  });

  await shop.page.tap(handle);

  expect(await shop.page.evaluate(`${draft}.value`)).toBe("");
});

test("on a phone, a pick without a text offers every meaning in the panel, and leaves nothing when nothing is said", async () => {
  const setKeyboard = await holdPhone(shop.page, phone);

  await shop.open(shop.project.address);

  await pickByTouch("document.querySelector('h1')");

  expect(await shop.page.evaluate(isWriting)).toBe(true);

  await setKeyboard(336);

  expect(
    await shop.page.evaluate(`${meaningNamed("Good")}.checkVisibility()`),
  ).toBe(true);

  await setKeyboard(0);

  expect(await shop.page.evaluate(`${foot}.textContent`)).toBe("Close");

  await shop.page.tap(foot);

  await pickByTouch("document.querySelector('a')");

  await shop.page.tap(meaningNamed("Good"));

  await shop.page.tap(buttonNamed("Save"));

  await vi.waitFor(async () => {
    expect(await shop.readComments()).toMatchObject([
      {
        element: { tag: "a" },
        entries: [{ tag: ["Good"], text: "" }],
      },
    ]);
  });

  await pickByTouch("document.querySelector('a')");

  expect(
    await shop.page.evaluate(`${meaningNamed("Good")}.checkVisibility()`),
  ).toBe(true);

  expect(await shop.page.evaluate(`${fieldNamed("Comment")}.value`)).toBe("");

  expect(await shop.page.evaluate(isWriting)).toBe(false);
});
