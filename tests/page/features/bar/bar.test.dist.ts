import { expect, test, vi } from "vitest";

import { hypot } from "@auaust/toolkit/math";

import {
  bar,
  handle,
  isDrafting,
  isPicking,
  layer,
  nested,
  outcome,
  status,
} from "#tests/constants.ts";
import { buttonNamed } from "#tests/helpers/buttonNamed.ts";
import { fieldNamed } from "#tests/helpers/fieldNamed.ts";
import { useShop } from "#tests/helpers/useShop.ts";

const shop = useShop();

const { openBar, choose, comment, redraw, open, send, readComments } = shop;

test("a Send whose bar was closed tells its outcome, the focus staying in the page", async () => {
  await open(shop.project.address);

  await comment("document.querySelector('h1')", "Larger");

  await shop.page.press("Escape");

  await shop.page.evaluate(`(() => {
    const ask = window.fetch;
    const answered = new Promise((resolve) => { window.answer = resolve; });
    window.fetch = async (...asked) => {
      if (String(asked[0]).endsWith("/send")) await answered;
      return ask(...asked);
    };
    document.body.append(document.createElement("input"));
  })()`);

  await openBar();

  await shop.page.click(buttonNamed("Send 1"));

  await shop.page.press("Escape");

  await shop.page.evaluate(
    "document.querySelector('input').focus(), window.answer()",
  );

  await expect.poll(() => shop.page.evaluate(outcome)).toMatch(/^✓ Sent/u);

  expect(await shop.page.evaluate("document.activeElement.tagName")).toBe(
    "INPUT",
  );
});

test("the bar opens where the author is looking, by keys alone too, and gives the focus back", async () => {
  await open(shop.project.address);

  await shop.page.evaluate(
    "document.body.style.height = '4000px'; document.body.prepend(document.createElement('input')); document.querySelector('input').focus()",
  );

  const focused = `(${layer}.shadowRoot.activeElement ?? document.activeElement).firstChild?.data ?? document.activeElement.localName`;

  const rest = await shop.page.centerOf(handle);

  const middle = await shop.page.evaluate<typeof rest>(
    "(({ clientWidth, clientHeight }) => ({ x: clientWidth / 2, y: clientHeight / 2 }))(document.documentElement)",
  );

  function call() {
    return shop.page.press("Space", { key: " ", alt: true });
  }

  function expectAt(expression: string, place: typeof rest) {
    return expect
      .poll(async () => {
        const { x, y } = await shop.page.centerOf(expression);

        return hypot(x - place.x, y - place.y) < 2;
      })
      .toBe(true);
  }

  await call();

  await expectAt(buttonNamed("Pick"), middle);

  expect(await shop.page.evaluate(isDrafting)).toBe(true);

  await shop.page.press("ArrowRight");

  expect(await shop.page.evaluate(focused)).toBe("Page");

  await shop.page.press("ArrowRight");

  await shop.page.press("ArrowDown");

  expect(await shop.page.evaluate(focused)).toBe("0 comments");

  await shop.page.press("Escape");

  expect(await shop.page.evaluate(focused)).toBe("⋯");

  await shop.page.press("Escape");

  expect(await shop.page.evaluate(bar)).toBeNull();

  expect(await shop.page.evaluate(focused)).toBe("input");

  await shop.page.point("document.querySelector('h1')");

  await shop.page.point("document.querySelector('li')");

  const pointer = await shop.page.centerOf("document.querySelector('li')");

  await call();

  await expectAt(buttonNamed("Pick"), pointer);

  expect(await shop.page.centerOf(handle)).toEqual(rest);

  await call();

  await shop.page.evaluate(
    "new Promise((done) => { document.addEventListener('scroll', done, { once: true }); scrollTo(0, 300); })",
  );

  await shop.page.call("Input.dispatchMouseEvent", {
    type: "mouseMoved",
    ...pointer,
  });

  await call();

  await expectAt(buttonNamed("Pick"), middle);

  await shop.page.press("Enter", { text: "\r" });

  expect(await shop.page.evaluate(isPicking)).toBe(true);

  await shop.page.click(handle);

  expect(await shop.page.evaluate(isPicking)).toBe(false);
});

test("the bar tells how its Send went, then closes at a press outside, which reaches what it is on, a frame included", async () => {
  await open(shop.project.address);

  await comment("document.querySelector('h1')", "Larger");

  await send();

  await shop.page.evaluate(`(() => {
    const [below, frame] = ["button", "iframe"].map((tag) => document.createElement(tag));
    below.addEventListener("click", () => { window.pressed = true; });
    document.body.append(below, frame);
  })()`);

  await shop.page.click("document.body.querySelector(':scope > button')");

  expect(await shop.page.evaluate("window.pressed")).toBe(true);

  expect(await shop.page.evaluate(`[${bar}, ${outcome}]`)).toEqual([
    null,
    undefined,
  ]);

  await openBar();

  await shop.page.click("document.querySelector('iframe')");

  await expect.poll(() => shop.page.evaluate(bar)).toBeNull();
});

test("a menu opens on hover, outlives a redraw of the page, and stays once clicked", async () => {
  await open(shop.project.address);

  await openBar();

  await shop.page.point(buttonNamed("More"));

  await shop.page.evaluate(`window.held = ${buttonNamed("On Protomatic")}`);

  await redraw(["Citadel"]);

  await shop.page.evaluate(
    "document.body.insertAdjacentHTML('beforeend', '<button data-protomatic-control>Restart</button>')",
  );

  await expect
    .poll(() => shop.page.evaluate(`${buttonNamed("Restart")} !== undefined`))
    .toBe(true);

  expect(
    await shop.page.evaluate(`window.held === ${buttonNamed("On Protomatic")}`),
  ).toBe(true);

  await shop.page.point("document.querySelector('h1')");

  await expect.poll(() => shop.page.evaluate(nested)).toBeNull();

  expect(await shop.page.evaluate(`${bar} !== null`)).toBe(true);

  await shop.page.click(buttonNamed("More"));

  await shop.page.point(buttonNamed("Pick"));

  expect(await shop.page.evaluate(nested)).toBeNull();
});

test("a page's marked buttons are offered in the bar as the page has them, and no longer in the page", async () => {
  await shop.page.call("Page.navigate", { url: shop.project.address });

  await expect.poll(() => shop.page.evaluate(status)).toBe("0 comments");

  await shop.page.evaluate(`(() => {
    const band = document.createElement("div");
    band.innerHTML = '<button data-protomatic-control>Restart</button><button data-protomatic-control hidden>Secret</button><select data-protomatic-control></select>';
    band.firstChild.addEventListener("click", () => {
      window.restarted = (window.restarted ?? 0) + 1;
      band.innerHTML = band.innerHTML;
    });
    document.body.append(band);
  })()`);

  await openBar();

  await shop.page.point(buttonNamed("More"));

  const offered = `[...${nested}.querySelectorAll('button')].slice(1, -2).map((button) => button.textContent + (button.disabled ? ' (disabled)' : ''))`;

  await expect.poll(() => shop.page.evaluate(offered)).toEqual(["Restart"]);

  expect(
    await shop.page.evaluate(
      "[...document.querySelectorAll('[data-protomatic-control]')].map((control) => control.checkVisibility())",
    ),
  ).toEqual([false, false, true]);

  await choose("Restart");

  expect(await shop.page.evaluate("window.restarted")).toBe(1);

  await openBar();

  await shop.page.point(buttonNamed("More"));

  await shop.page.evaluate(`(() => {
    const [restart, secret] = document.querySelectorAll("button[data-protomatic-control]");
    restart.firstChild.data = "Start over";
    restart.disabled = true;
    secret.hidden = false;
  })()`);

  await expect
    .poll(() => shop.page.evaluate(offered))
    .toEqual(["Start over (disabled)", "Secret"]);

  await shop.page.evaluate(
    "document.querySelectorAll('button[data-protomatic-control]').forEach((button) => button.style.visibility = 'hidden')",
  );

  await expect.poll(() => shop.page.evaluate(offered)).toEqual([]);
});

test("typing with Alt held in a text field presses no shortcut", async () => {
  await open(shop.project.address);

  await shop.page.evaluate(`(() => {
    const root = document.querySelector("price-tag").shadowRoot;
    root.innerHTML = "<input>";
    root.querySelector("input").focus();
  })()`);

  await shop.page.press("KeyC", {
    key: "ç",
    alt: true,
    text: "ç",
  });

  expect(
    await shop.page.evaluate(
      "document.querySelector('price-tag').shadowRoot.querySelector('input').value",
    ),
  ).toBe("ç");

  expect(await shop.page.evaluate(isPicking)).toBe(false);

  await comment("document.querySelector('h1')", "a");

  await shop.page.press("Digit1", {
    key: "{",
    alt: true,
    text: "{",
  });

  expect(await shop.page.evaluate(`${fieldNamed("Confident")}.value`)).toBe(
    "a{",
  );

  await shop.page.press("Escape");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      {
        confident: "a{",
        reactions: [],
        draft: false,
      },
    ]);
  });
});
