import { expect, test, vi } from "vitest";

import { hypot } from "@auaust/toolkit/math";

import {
  bar,
  draft,
  editor,
  handle,
  isDrafting,
  isPicking,
  layer,
  longLimit,
  nested,
  outcome,
  status,
} from "#tests/constants.ts";
import { buttonNamed } from "#tests/helpers/buttonNamed.ts";
import { fieldNamed } from "#tests/helpers/fieldNamed.ts";
import { holdPhone } from "#tests/helpers/holdPhone.ts";
import { said } from "#tests/helpers/said.ts";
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

  const offered = `[...${nested}.querySelectorAll('button')].slice(1, -3).map((button) => button.textContent + (button.disabled ? ' (disabled)' : ''))`;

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
        entries: [said("Confident", "a{")],
        draft: false,
      },
    ]);
  });
});

const hideHandle = "Hide the handle, Alt+Space opens the bar";

const isHandleShown = `getComputedStyle(${handle}).visibility === "visible"`;

test(
  "a handle hidden at rest hides in every window, until it has something to tell or is shown again",
  async () => {
    const other = await shop.openPage();

    function expectShown(isShown: boolean) {
      return expect
        .poll(async () => {
          return [
            await shop.page.evaluate(isHandleShown),
            await other.evaluate(isHandleShown),
          ];
        })
        .toEqual([isShown, isShown]);
    }

    async function call(): Promise<void> {
      await shop.page.press("Space", { key: " ", alt: true });

      await expect.poll(() => shop.page.evaluate(`${bar} !== null`)).toBe(true);
    }

    try {
      await open(shop.project.address);

      await other.call("Page.navigate", { url: shop.project.address });

      await expect.poll(() => other.evaluate(`${handle} !== null`)).toBe(true);

      await expectShown(true);

      await choose(hideHandle);

      await expectShown(false);

      await shop.reload();

      await expectShown(false);

      await shop.page.press("KeyC", { alt: true });

      await expectShown(true);

      await shop.page.press("Escape");

      await expectShown(false);

      await shop.page.evaluate(
        "window.ask = window.fetch, window.fetch = async () => { throw new TypeError('refused'); }",
      );

      await call();

      await shop.page.click(buttonNamed("Page"));

      await shop.page.call("Input.insertText", { text: "Too dense" });

      await expect.poll(() => shop.page.evaluate(isHandleShown)).toBe(true);

      await shop.page.evaluate("window.fetch = window.ask");

      await shop.page.press("Escape");

      await expectShown(false);

      await call();

      await send();

      await expectShown(false);

      await shop.page.press("Escape");

      await shop.page.call("Input.dispatchMouseEvent", {
        type: "mouseMoved",
        x: 200,
        y: 150,
      });

      await shop.page.call("Input.dispatchMouseEvent", {
        type: "mouseMoved",
        x: 210,
        y: 160,
      });

      await call();

      const pick = await shop.page.centerOf(buttonNamed("Pick"));

      expect(hypot(pick.x - 210, pick.y - 160)).toBeLessThan(2);

      await choose("Show the handle");

      await expectShown(true);
    } finally {
      await other.close();
    }
  },
  longLimit,
);

test("where touch is the only pointer, the handle always shows", async () => {
  await open(shop.project.address);

  await choose(hideHandle);

  await expect.poll(() => shop.page.evaluate(isHandleShown)).toBe(false);

  await shop.page.call("Emulation.setTouchEmulationEnabled", { enabled: true });

  await expect.poll(() => shop.page.evaluate(isHandleShown)).toBe(true);

  await openBar();

  await shop.page.tap(buttonNamed("More"));

  await expect
    .poll(() => shop.page.evaluate(`${buttonNamed("Turn off")} !== undefined`))
    .toBe(true);

  expect(
    await shop.page.evaluate(`${buttonNamed("Show the handle")} === undefined`),
  ).toBe(true);
});

test("on a phone, what is typed stays above the keyboard, in the bar and in a comment", async () => {
  const setKeyboard = await holdPhone(shop.page);

  await shop.open(shop.project.address);

  const bottom = `Math.round(${bar}.getBoundingClientRect().bottom)`;

  const width = `${bar}.offsetWidth`;

  await shop.page.tap(handle);

  await shop.page.tap(draft);

  await setKeyboard(330);

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(bottom)).toBe(430);
  });

  expect(await shop.page.evaluate(width)).toBe(390);

  await shop.page.call("Input.insertText", { text: "Softer" });

  await shop.page.evaluate("window.reached = []");

  await shop.page.tap("document.querySelector('a')");

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(width)).toBeLessThan(390);
  });

  expect(await shop.page.evaluate("window.reached")).toEqual([]);

  expect(await shop.page.evaluate(`${draft}.value`)).toBe("Softer");

  await setKeyboard(0);

  await shop.page.tap(draft);

  await setKeyboard(330);

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(width)).toBe(390);
  });

  await setKeyboard(0);

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(isDrafting)).toBe(false);

    expect(await shop.page.evaluate(width)).toBeLessThan(390);
  });

  await shop.page.tap(buttonNamed("Page"));

  await setKeyboard(500);

  await vi.waitFor(async () => {
    const { top, height } = await shop.page.evaluate<{
      top: number;
      height: number;
    }>(`${editor}.getBoundingClientRect().toJSON()`);

    expect(top).toBeGreaterThanOrEqual(0);

    expect(top + height).toBeLessThanOrEqual(260);
  });
});

test(
  "the count of Send is a badge on the corner of its button, whole on a phone too, gone with what it counts",
  { timeout: longLimit },
  async () => {
    const counted = buttonNamed("Send 1");

    /**
     * How far the badge stands from the corner, and whether its top and
     * right ends are seen.
     */
    const badge = `(() => {
      const button = ${counted};
      const badge = button.querySelector(".count");
      const corner = button.getBoundingClientRect();
      const { x, y, width, height, top, right } = badge.getBoundingClientRect();
      const { shadowRoot } = ${layer};
      const seen = [[x + width / 2, top + 1], [right - 1, y + height / 2]];
      return {
        name: button.firstChild.data,
        count: badge.textContent,
        off: Math.max(Math.abs(x + width / 2 - corner.right), Math.abs(y + height / 2 - corner.top)),
        isWhole: seen.every((place) => shadowRoot.elementFromPoint(...place) === badge),
      };
    })()`;

    const whole = {
      name: "Send",
      count: "1",
      isWhole: true,
      off: expect.closeTo(2.5, 0),
    };

    await open(shop.project.address);

    await openBar();

    expect(
      await shop.page.evaluate(
        `${buttonNamed("Send")}.querySelector(".count")`,
      ),
    ).toBeNull();

    await shop.page.press("Escape");

    await comment("document.querySelector('h1')", "Larger");

    await shop.page.press("Escape");

    await openBar();

    await vi.waitFor(async () => {
      expect(await shop.page.evaluate(badge)).toEqual(whole);
    });

    await shop.page.press("Escape");

    await holdPhone(shop.page);

    await shop.page.tap(handle);

    expect(await shop.page.evaluate(badge)).toEqual(whole);

    await shop.page.tap(draft);

    await vi.waitFor(async () => {
      expect(
        await shop.page.evaluate(`${bar}.classList.contains("sheet")`),
      ).toBe(true);
    });

    expect(await shop.page.evaluate(badge)).toEqual(whole);
  },
);

test("the bar is as wide as its buttons, the field under them adding nothing", async () => {
  await open(shop.project.address);

  await openBar();

  const {
    left,
    right,
  } = await shop.page.evaluate<Record<"left" | "right", number>>(`(() => {
    const row = ${bar}.getBoundingClientRect();
    const items = [...${bar}.querySelectorAll(".item")].map((item) => item.getBoundingClientRect());
    return { left: items.at(0).left - row.left, right: row.right - items.at(-1).right };
  })()`);

  expect(right).toBeCloseTo(left, 0);
});

test("the layer is opaque for who asks for more contrast", async () => {
  await open(shop.project.address);

  await comment("document.querySelector('h1')", "Larger");

  await shop.page.press("Escape");

  await openBar();

  const seeThrough = `[${handle}, ${bar}, ${bar}.querySelector(".count")]
    .filter((part) => /rgba|\\//.test(getComputedStyle(part).backgroundColor)).length`;

  expect(await shop.page.evaluate(seeThrough)).toBe(3);

  await shop.page.call("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-contrast", value: "more" }],
  });

  expect(await shop.page.evaluate(seeThrough)).toBe(0);

  await shop.page.call("Emulation.setEmulatedMedia", { features: [] });
});
