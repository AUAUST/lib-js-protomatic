import { expect, test, vi } from "vitest";

import {
  bar,
  draft,
  editor,
  handle,
  isDrafting,
  isPicking,
  outline,
  outlined,
  reached,
} from "#tests/constants.ts";
import { buttonNamed } from "#tests/helpers/buttonNamed.ts";
import { holdPhone } from "#tests/helpers/holdPhone.ts";
import { useShop } from "#tests/helpers/useShop.ts";

const shop = useShop();

const { pick, roll, redraw, open } = shop;

test("an element is picked by pointer, whatever it is, without the page reacting", async () => {
  await open(shop.project.address);

  for (const [element, name] of [
    ["document.querySelector('a')", "a “Read more”"],
    ["document.querySelector('p button')", "button “Sold out”"],
    [
      "document.querySelector('price-tag').shadowRoot.querySelector('b')",
      "b “CHF 60”",
    ],
  ] as const) {
    await pick();

    await shop.page.click(element);

    expect(await shop.page.evaluate(outlined)).toBe(name);
  }

  expect(await shop.page.evaluate("location.pathname")).toBe("/");
  expect(await shop.page.evaluate("window.reached")).toEqual([]);
});

test("keys pick, and Escape leaves the page's dialog open", async () => {
  await open(shop.project.address);

  await shop.page.evaluate("document.querySelector('dialog').showModal()");

  await shop.page.press("KeyC", { key: "ç", alt: true });

  await shop.page.point("document.querySelector('dialog button')");

  expect(await shop.page.evaluate(outlined)).toBe("button “Close”");

  await shop.page.press("ArrowUp");

  await shop.page.press("Enter");

  expect(await shop.page.evaluate(outlined)).toBe("dialog “Close”");

  await shop.page.press("Escape");

  await shop.page.press("KeyC", { key: "ç", alt: true });

  await shop.page.press("Escape");

  expect(
    await shop.page.evaluate("document.querySelector('dialog').open"),
  ).toBe(true);

  expect(await shop.page.evaluate("window.reached")).toEqual([]);
});

test("Alt and the wheel pick the layer, one a notch or a swipe, and the wheel alone scrolls", async () => {
  await open(shop.project.address);

  await shop.page.evaluate("document.body.style.height = '4000px'");

  const target = "document.querySelector('li span')";

  await pick();

  await shop.page.point(target);

  const place = await shop.page.centerOf(target);

  const start = Date.now();

  const deepest = await shop.page.evaluate(outlined);

  expect(deepest).toContain("span");

  await roll(place, -100, { alt: true, at: start });

  expect(await shop.page.evaluate(outlined)).toContain("li");

  await roll(place, -100, { alt: true, at: start + 100 });

  expect(await shop.page.evaluate(outlined)).toContain("ul");

  await roll(place, 100, { alt: true, at: start + 200 });

  expect(await shop.page.evaluate(outlined)).toContain("li");

  for (const [index, delta] of [
    4, 0, 30, 90, 60, 40, 20, 9, 3, 0, 1,
  ].entries()) {
    await roll(place, -delta, { alt: true, at: start + 400 + index * 16 });
  }

  expect(await shop.page.evaluate(outlined)).toContain("ul");

  await roll(place, 100, { alt: true, at: start + 800 });

  expect(await shop.page.evaluate("scrollY")).toBe(0);

  await shop.page.call("Input.dispatchMouseEvent", {
    type: "mouseMoved",
    x: place.x + 1,
    y: place.y,
  });

  expect(await shop.page.evaluate(outlined)).toContain("li");

  await shop.page.click(target);

  await shop.page.click(buttonNamed("Comment"));

  expect(await shop.page.evaluate(`${editor}.ariaLabel`)).toContain("li");

  await shop.page.press("Escape");

  await pick();

  await roll(place, 300, { at: start + 2000 });

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate("scrollY")).toBe(300);

    expect(await shop.page.evaluate(outlined)).toContain("body");
  });

  await shop.page.press("Escape");

  await shop.page.press("KeyC", { alt: true });

  await shop.page.press("ArrowDown");

  const chosen = await shop.page.evaluate(outlined);

  for (const type of ["mousePressed", "mouseReleased"]) {
    await shop.page.call("Input.dispatchMouseEvent", {
      type,
      ...place,
      button: "left",
      clickCount: 1,
    });
  }

  expect(chosen).toContain("h1");

  await shop.page.click(buttonNamed("Comment"));

  expect(await shop.page.evaluate(`${editor}.ariaLabel`)).toContain("h1");
});

test("the wheel scrolls a list of its own under the pointer, then the page once it ends, a swipe keeping to what it began", async () => {
  await open(shop.project.address);

  await shop.page.evaluate(`(() => {
    document.body.style.height = "4000px";
    Object.assign(document.querySelector("ul").style, { height: "60px", overflow: "auto" });
  })()`);

  const scrolled = "[document.querySelector('ul').scrollTop, scrollY]";

  const end = await shop.page.evaluate<number>(
    "(({ scrollHeight, clientHeight }) => scrollHeight - clientHeight)(document.querySelector('ul'))",
  );

  await pick();

  const place = await shop.page.centerOf("document.querySelector('ul')");

  const start = Date.now();

  await roll(place, 20, { at: start });

  expect(await shop.page.evaluate(scrolled)).toEqual([20, 0]);

  await roll(place, 20, { alt: true, at: start + 16 });

  await roll(place, 400, { at: start + 32 });

  await roll(place, 40, { at: start + 48 });

  expect(await shop.page.evaluate(scrolled)).toEqual([end, 0]);

  const selected = await shop.page.evaluate(outlined);

  await roll(place, -100, { alt: true, at: start + 200 });

  expect(await shop.page.evaluate(outlined)).not.toBe(selected);

  await roll(place, -60, { at: start + 216 });

  expect(await shop.page.evaluate(scrolled)).toEqual([end, 0]);

  await roll(place, 40, { at: start + 400 });

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(scrolled)).toEqual([end, 40]);
  });

  await shop.page.evaluate(`(() => {
    scrollTo(0, 0);
    const list = document.querySelector("ul");
    list.scrollTop = 0;
    list.style.scrollSnapType = "y mandatory";
    for (const { style } of list.children) {
      Object.assign(style, { height: "60px", scrollSnapAlign: "start" });
    }
  })()`);

  for (const index of [0, 1, 2]) {
    await roll(place, 15, { at: start + 1000 + index * 16 });
  }

  expect(await shop.page.evaluate(scrolled)).toEqual([60, 0]);
});

test("a first tap selects and a second one picks, the row of a touch screen choosing the depth", async () => {
  await shop.page.call("Emulation.setTouchEmulationEnabled", { enabled: true });

  await open(shop.project.address);

  await shop.page.tap(handle);

  expect(await shop.page.evaluate(`${draft}.checkVisibility()`)).toBe(true);

  expect(await shop.page.evaluate(isDrafting)).toBe(false);

  await shop.page.tap(buttonNamed("Pick"));

  await shop.page.tap("document.querySelector('a')");

  expect(await shop.page.evaluate(outlined)).toBe("a “Read more”");

  await shop.page.tap(buttonNamed("The element around"));

  expect(await shop.page.evaluate(outlined)).toContain("p “Read more");

  await shop.page.tap(buttonNamed("Cancel"));

  expect(await shop.page.evaluate(bar)).toBeNull();

  await shop.page.tap(handle);

  await shop.page.tap(buttonNamed("Pick"));

  await shop.page.tap("document.querySelector('a')");

  await shop.page.tap("document.querySelector('a')");

  await shop.page.tap(buttonNamed("Comment"));

  expect(await shop.page.evaluate(`${editor}.ariaLabel`)).toContain(
    "Read more",
  );

  await shop.page.press("Escape");

  await shop.page.tap(handle);

  await shop.page.tap(buttonNamed("Page"));

  expect(await shop.page.evaluate(`${editor}.ariaLabel`)).toBe(
    "Comment on The whole page",
  );
});

test("a picked element is found again after a redraw, and never mistaken for its likes", async () => {
  const row = `(${outline}) && [...document.querySelectorAll("li")].find((row) => Math.abs(row.querySelector("button").getBoundingClientRect().top - ${outline}.getBoundingClientRect().top) < 1)?.textContent`;

  await open(shop.project.address);

  await pick();

  await shop.page.click("document.querySelectorAll('li button')[1]");

  await redraw(["Plasma", "Citadel", "Arzier"]);

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(row)).toBe("Arzier Buy");
  });

  await redraw(["Plasma", "Citadel"]);

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(outlined)).toBeUndefined();
  });
});

test("a tap its click does not tell from a mouse selects, showing what the arrows reach", async () => {
  await holdPhone(shop.page);

  await open(shop.project.address);

  await shop.page.evaluate(
    "window.addEventListener('click', (event) => void Object.defineProperty(event, 'pointerType', { value: '' }), { capture: true })",
  );

  await shop.page.tap(handle);

  expect(await shop.page.evaluate(isDrafting)).toBe(false);

  await shop.page.tap(buttonNamed("Pick"));

  const disabled = `[...${bar}.querySelectorAll("button:disabled")].map(({ ariaLabel }) => ariaLabel)`;

  expect(await shop.page.evaluate(disabled)).toEqual([
    "Pick this element",
    "The element inside",
    "The element around",
    "The element before",
    "The element after",
  ]);

  const first = "document.querySelector('ul').firstElementChild";

  await shop.page.evaluate(
    "document.body.insertAdjacentHTML('afterbegin', '<ul><li>One</li><li>Two</li><li>Three</li></ul>')",
  );

  await shop.page.tap(first);

  expect(await shop.page.evaluate(isPicking)).toBe(true);

  expect(await shop.page.evaluate(outlined)).toBe("li “One”");

  expect(await shop.page.evaluate(disabled)).toEqual([
    "The element inside",
    "The element before",
  ]);

  expect(await shop.page.evaluate(reached)).toBe(3);

  await shop.page.tap(buttonNamed("The element after"));

  await shop.page.tap(first);

  expect(await shop.page.evaluate(isPicking)).toBe(true);

  await shop.page.tap(first);

  expect(await shop.page.evaluate(isPicking)).toBe(false);
});

test("with a mouse, an arrow frames what the next ones reach, until the pointer selects", async () => {
  await open(shop.project.address);

  await pick();

  await shop.page.point("document.querySelector('a')");

  expect(await shop.page.evaluate(reached)).toBe(0);

  await shop.page.press("ArrowUp");

  expect(await shop.page.evaluate(reached)).toBeGreaterThan(1);

  await shop.page.point("document.querySelector('p button')");

  expect(await shop.page.evaluate(reached)).toBe(0);
});
