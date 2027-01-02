import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { expect, onTestFailed, test, vi } from "vitest";

import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { bar, handle, layer } from "#tests/constants.ts";
import { buttonNamed } from "#tests/helpers/buttonNamed.ts";
import { fieldNamed } from "#tests/helpers/fieldNamed.ts";
import { holdPhone } from "#tests/helpers/holdPhone.ts";
import { said } from "#tests/helpers/said.ts";
import { useShop } from "#tests/helpers/useShop.ts";

const shop = useShop();

const { openBar, choose, comment, reload, open, send, waitForSend } = shop;

test("a page declaring personas, variants and actions gets them offered, is told each choice and keeps it across a reload", async () => {
  await shop.restart({
    page: `<!doctype html>
<title>Tea</title>
<h1>Tea</h1>
<script type="module">
  window.told = [];
  window.protomatic = {
    personas: [{ name: "Vera", story: "Buys tea" }, { name: "Omar", story: "Knows the shop" }],
    applyPersona: ({ name }, cause) => told.push(name + " " + cause),
    variants: [{ name: "A", principle: "One at a time" }, { name: "B", principle: "All at once" }],
    applyVariant: ({ name }) => told.push(name),
    actions: [{ label: "Fill", run: () => told.push("filled") }, { label: "Next", isPrimary: true, run: () => told.push("next") }],
  };
</script>`,
    server: {
      cors: {},
    },
  });

  const told = "window.told.splice(0).join()";

  const card = `${layer}.shadowRoot.querySelector('.story:not([hidden])')`;

  await open(`${shop.project.address}?a=1#top`);

  expect(await shop.page.evaluate(told)).toBe("Vera load,A");

  expect(await shop.page.evaluate(`${card}.innerText`)).toContain("Buys tea");

  await openBar();

  await shop.page.point(buttonNamed("More"));

  await shop.page.point(buttonNamed("Persona: Vera"));

  await shop.page.click(buttonNamed("Omar"));

  await openBar();

  await shop.page.point(buttonNamed("Variant: A"));

  await shop.page.click(buttonNamed("B: All at once"));

  await choose("Fill");

  await openBar();

  await shop.page.click(buttonNamed("Next"));

  expect(await shop.page.evaluate(told)).toBe("Omar choice,B,filled,next");

  await reload();

  expect(await shop.page.evaluate(told)).toBe("Omar load,B");

  expect(await shop.page.evaluate("location.search + location.hash")).toBe(
    "?a=1&protomatic-variant=B#top",
  );

  expect(await shop.page.evaluate(`${card}.innerText`)).toContain(
    "Knows the shop",
  );

  await shop.page.click(buttonNamed("Restart"));

  expect(await shop.page.evaluate(told)).toBe("Omar restart");

  await comment("document.querySelector('h1')", "Larger");

  await send();

  const { stdout } = await waitForSend();

  expect(stdout).toContain("as persona Omar, on variant B");

  await shop.page.click(buttonNamed("Close the story"));

  await reload();

  expect(await shop.page.evaluate(`${card} === null`)).toBe(true);

  await shop.page.evaluate("window.protomatic = { actions: [] }");

  await openBar();

  await shop.page.point(buttonNamed("More"));

  expect(
    await shop.page.evaluate(`${layer}.shadowRoot.textContent`),
  ).not.toMatch(/Persona: |Variant: |Omar/u);
});

test("a comment holds the state it was left in, with what the project adds to it", async () => {
  await open(shop.project.address);

  await shop.page.evaluate(`(() => {
    window.step = 1;
    window.protomatic = {
      session: () => ({ persona: "Vera" }),
      visit: async () => ({ template: "product" }),
      comment: () => {
        if (window.step === 3) throw new Error("No cart");
        return { step: window.step };
      },
    };
  })()`);

  await comment("document.querySelector('h1')", "One");

  await shop.page.press("Escape");

  await shop.page.evaluate(
    "window.step = 2; document.querySelector('dialog').show()",
  );

  await comment("document.querySelector('a')", "Two");

  await shop.page.press("Escape");

  await shop.page.evaluate("window.step = 3");

  await comment("document.querySelector('ul')", "Three");

  await shop.page.press("Escape");

  await vi.waitFor(async () => {
    expect(
      JSON.parse(
        await readFile(join(shop.project.folder, "comments.json"), "utf-8"),
      ),
    ).toMatchObject({
      sessions: [
        {
          browser: expect.stringContaining("Chrome"),
          facts: { persona: "Vera" },
        },
      ],
      visits: [
        {
          address: shop.project.address,
          title: "Shop",
          code: null,
          facts: { template: "product" },
        },
      ],
      comments: [
        {
          entries: [said("Confident", "One")],
          dialog: null,
          facts: { step: 1 },
        },
        {
          entries: [said("Confident", "Two")],
          dialog: "dialog “Close”",
          facts: { step: 2 },
        },
        {
          entries: [said("Confident", "Three")],
          facts: null,
        },
      ],
    });
  });
});

test("a variant is shown by its place from a closed bar, or as a link in the bar, the page keeping its scroll and what is written", async () => {
  await shop.restart({
    page: `<!doctype html>
<title>Cups</title>
<main></main>
<script type="module">
  window.pressed = [];
  addEventListener("keydown", ({ code }) => pressed.push(code));
  const heights = { A: 3000, B: 1200, C: 3000 };
  window.protomatic = {
    variants: ["A", "B", "C"].map((name) => ({ name, principle: "Layout " + name })),
    applyVariant: async ({ name }) => {
      document.querySelector("main").innerHTML = "";
      await new Promise((done) => requestAnimationFrame(() => setTimeout(done)));
      await window.late;
      document.querySelector("main").innerHTML = "<b style='display: block; height: " + heights[name] + "px'>" + name + "</b>";
    },
  };
</script>`,
    server: {
      cors: {},
    },
  });

  const shown = "document.querySelector('main').textContent";

  const sign = `${handle}.textContent`;

  function show(digit: number) {
    return shop.page.press(`Digit${digit}`, { alt: true });
  }

  function expectShown(name: string) {
    return expect.poll(() => shop.page.evaluate(shown)).toBe(name);
  }

  await open(shop.project.address);

  await expectShown("A");

  const size = `${handle}.offsetWidth + "×" + ${handle}.offsetHeight`;

  expect(await shop.page.evaluate(size)).toBe("22×22");

  expect(await shop.page.evaluate(sign)).toBe("1");

  await shop.page.evaluate("window.isSame = true; scrollTo(0, 1500)");

  await show(2);

  await expectShown("B");

  expect(await shop.page.evaluate(sign)).toBe("2");

  expect(await shop.page.evaluate(bar)).toBeNull();

  await show(0);

  await expectShown("A");

  await expect.poll(() => shop.page.evaluate("scrollY")).toBe(1500);

  await shop.page.evaluate(
    "window.late = new Promise((done) => { window.draw = done; }); 0",
  );

  await show(2);

  await expect.poll(() => shop.page.evaluate("scrollY")).toBe(0);

  await show(3);

  await shop.page.evaluate("window.draw(); window.late = undefined; 0");

  await expectShown("C");

  await expect.poll(() => shop.page.evaluate("scrollY")).toBe(1500);

  await show(1);

  await expectShown("A");

  await expect.poll(() => shop.page.evaluate("scrollY")).toBe(1500);

  await show(9);

  expect(await shop.page.evaluate("window.pressed.splice(0)")).toEqual([
    "Digit9",
  ]);

  await comment("document.querySelector('main b')", "Kept");

  await shop.page.press("Digit3", {
    key: "#",
    alt: true,
    text: "#",
  });

  expect(await shop.page.evaluate(`${fieldNamed("Confident")}.value`)).toBe(
    "Kept#",
  );

  await openBar();

  await shop.page.point(buttonNamed("Variant: A"));

  await shop.page.click(buttonNamed("B: Layout B"), "middle");

  await expect
    .poll(() => shop.addresses())
    .toContainEqual(expect.stringContaining("protomatic-variant=B"));

  expect(await shop.page.evaluate(shown)).toBe("A");

  await shop.page.click(buttonNamed("C: Layout C"));

  await expectShown("C");

  expect(await shop.page.evaluate(sign)).toBe("3");

  expect(await shop.page.evaluate("window.isSame")).toBe(true);

  expect(await shop.page.evaluate(`${fieldNamed("Confident")}.value`)).toBe(
    "Kept#",
  );

  await reload();

  await expect
    .poll(() => shop.page.evaluate(`${fieldNamed("Confident")}?.value`))
    .toBe("Kept#");

  await expectShown("C");

  await shop.page.press("Escape");

  await shop.page.evaluate("window.pressed.length = 0; window.protomatic = {}");

  await show(1);

  expect(await shop.page.evaluate("window.pressed")).toEqual(["Digit1"]);

  expect(await shop.page.evaluate(sign)).toBe("◦");

  await openBar();

  expect(await shop.page.evaluate(`${bar}.innerText`)).not.toContain("Variant");
});

test("a comment and a Send save an address naming the variant shown, none once the page declares none", async () => {
  const address = `${shop.project.address}?protomatic-variant=B&step=2`;

  async function readAddresses(): Promise<unknown> {
    const [comments, sent] = await awaitAll(
      map(["comments.json", "sent.json"], async (name) => {
        return JSON.parse(
          await readFile(join(shop.project.folder, name), "utf-8"),
        );
      }),
    );

    return [comments.visits.at(-1).address, sent.address];
  }

  await open(address);

  await comment("document.querySelector('h1')", "One");

  await send();

  const plain = `${shop.project.address}?step=2`;

  expect(await readAddresses()).toEqual([plain, plain]);

  await shop.page.evaluate(
    "window.protomatic = { variants: [{ name: 'B', principle: 'All at once' }] }",
  );

  await comment("document.querySelector('a')", "Two");

  await send();

  expect(await readAddresses()).toEqual([address, address]);
});

test("on a phone, the card of a persona leaves the page at its first press or scroll, until asked for again", async () => {
  await shop.restart({
    page: `<!doctype html>
<meta name="viewport" content="width=device-width"><title>Tea</title>
<button>Buy</button>
<iframe style="display: block"></iframe>
<p style="height: 3000px">Tea</p>
<script>
  window.bought = 0;
  document.querySelector("button").onclick = () => { window.bought += 1; };
  window.protomatic = {
    personas: [{ name: "Vera", story: "Buys tea. ".repeat(200) }, { name: "Omar", story: "Knows the shop" }],
  };
</script>`,
  });

  await holdPhone(shop.page);

  const card = `${layer}.shadowRoot.querySelector('.story:not([hidden])')`;

  const isShown = `${card} !== null`;

  async function press(name: string): Promise<void> {
    await shop.page.tap(buttonNamed(name));
  }

  await open(shop.project.address);

  await shop.page.tap(`${card}.querySelector("h2")`);

  let heard: unknown;

  onTestFailed(() => void console.error("The card heard", heard));

  await shop.page.evaluate(`(() => {
    window.heard = [];
    for (const type of ["pointerdown", "pointercancel", "touchstart", "touchmove", "touchend", "scroll"]) {
      ${card}.addEventListener(type, ({ cancelable, touches }) => {
        window.heard.push([type, cancelable, touches?.[0]?.clientY]);
      }, { passive: true });
    }
  })()`);

  await shop.page.swipe(card, 100);

  await expect
    .poll(async () => {
      heard = await shop.page.evaluate(
        `JSON.stringify({ heard: window.heard, card: ${card}?.getBoundingClientRect(), content: ${card}?.scrollHeight, view: [innerWidth, innerHeight, devicePixelRatio], isVisible: document.visibilityState, hasFocus: document.hasFocus() })`,
      );

      return shop.page.evaluate(`[${isShown}, ${card}.scrollTop > 0, scrollY]`);
    })
    .toEqual([true, true, 0]);

  await shop.page.tap("document.querySelector('button')");

  expect(await shop.page.evaluate(`[${isShown}, window.bought]`)).toEqual([
    false,
    1,
  ]);

  await reload();

  expect(await shop.page.evaluate(isShown)).toBe(false);

  await shop.page.tap(handle);

  await press("More");

  await press("Persona: Vera");

  await press("Omar");

  expect(await shop.page.evaluate(`${card}.innerText`)).toContain("Omar");

  await shop.page.swipe("document.querySelector('button')", 100);

  await expect
    .poll(() => shop.page.evaluate(`[${isShown}, scrollY > 0]`))
    .toEqual([false, true]);

  await shop.page.tap(handle);

  await press("More");

  await press("Persona: Omar");

  await press("Vera");

  await shop.page.tap(handle);

  await press("Pick");

  expect(await shop.page.evaluate(isShown)).toBe(true);

  await shop.page.tap("document.querySelector('p')");

  expect(await shop.page.evaluate(isShown)).toBe(false);

  await reload();

  await shop.page.tap(handle);

  await press("More");

  await press("Persona: Vera");

  await press("Omar");

  await shop.page.tap("document.querySelector('iframe')");

  await expect.poll(() => shop.page.evaluate(isShown)).toBe(false);
});
