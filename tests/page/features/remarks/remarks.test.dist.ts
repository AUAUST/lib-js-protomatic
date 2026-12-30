import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { expect, test } from "vitest";

import { editor, longLimit, panel, status } from "#tests/constants.ts";
import { buttonNamed } from "#tests/helpers/buttonNamed.ts";
import { useShop } from "#tests/helpers/useShop.ts";

const shop = useShop();

const {
  choose,
  pick,
  comment,
  reload,
  open,
  send,
  protomatic,
  readComments,
  readRemarks,
  waitForSend,
} = shop;

test(
  "a remark on Protomatic is left while picking, apart from the comments, until it is forwarded",
  { timeout: longLimit },
  async () => {
    await open(shop.project.address);

    await comment("document.querySelector('h1')", "Larger");

    await pick();

    await shop.page.point("document.querySelector('li span')");

    await shop.page.press("Space", { key: " ", alt: true });

    for (const key of [
      "ArrowRight",
      "ArrowRight",
      "ArrowRight",
      "ArrowDown",
      "ArrowDown",
    ]) {
      await shop.page.press(key);
    }

    await shop.page.press("Enter", { text: "\r" });

    await shop.page.call("Input.insertText", { text: "The wheel jumps" });

    await expect.poll(readRemarks).toMatchObject([
      {
        text: "The wheel jumps",
        layer: {
          isPicking: true,
          selected: "span “Citadel”",
          commented: null,
          isServerUnreachable: false,
        },
      },
    ]);

    expect(await readComments()).toHaveLength(1);

    expect(await shop.page.evaluate(status)).toBe("1 comment");

    await reload();

    await expect
      .poll(() => shop.page.evaluate(panel))
      .toContain("On Protomatic");

    await comment("document.querySelector('h1')", " Bold");

    expect(await shop.page.evaluate(panel)).toContain("h1");

    await choose("On Protomatic");

    expect(await shop.page.evaluate(panel)).toContain("On Protomatic");

    await shop.page.call("Input.insertText", { text: "The bar hides" });

    await expect.poll(readRemarks).toHaveLength(2);

    const [first, second] = await readRemarks();

    expect(second.layer).toMatchObject({
      isPicking: false,
      commented: "h1 “Families”",
    });

    await send();

    const sent = (await waitForSend()).stdout;

    expect(sent).toMatch(/1 written or changed, 0 others/u);

    expect(sent).toMatch(
      /\n.*2 remarks on Protomatic.*protomatic remarks.*\n$/u,
    );

    expect(sent).not.toContain("wheel");

    const printed = (await protomatic("remarks", shop.project.folder)).stdout;

    expect(printed).toMatch(
      /The wheel jumps\n\nPage: http.+, window \d+×\d+, .+\nBuild: \d.+\nLayer just before: picking, `span “Citadel”` selected/u,
    );

    await shop.page.click(buttonNamed("The wheel jumps"));

    await shop.page.call("Input.insertText", { text: " twice" });

    await expect
      .poll(async () => (await readRemarks())[0].text)
      .toContain("twice");

    await protomatic(
      "answer",
      join(shop.project.folder, "tool"),
      first.id,
      second.id,
      "--state=done",
    );

    const amended = (await protomatic("remarks", shop.project.folder)).stdout;

    expect(amended).toContain("twice");

    expect(amended).not.toContain("The bar hides");

    await protomatic(
      "answer",
      join(shop.project.folder, "tool"),
      first.id,
      "--state=done",
    );

    await comment("document.querySelector('h1')", " Italic");

    await send();

    expect((await waitForSend()).stdout).not.toContain("on Protomatic");
  },
);

test("a remark the server does not take is told and kept until it does", async () => {
  await mkdir(join(shop.project.folder, "tool"), { recursive: true });

  await writeFile(join(shop.project.folder, "tool/comments.json"), "{ broken");

  await open(shop.project.address);

  await choose("On Protomatic");

  await shop.page.call("Input.insertText", { text: "Too slow" });

  await expect
    .poll(() => {
      return shop.page.evaluate(
        `${editor}.querySelector('footer').textContent`,
      );
    })
    .toContain("the server did not take this remark");

  await shop.page.press("Escape");

  await reload();

  await expect
    .poll(() => {
      return shop.page.evaluate(status);
    })
    .toContain("1 remark on Protomatic not saved");

  await choose("1 remark on Protomatic not saved");

  expect(
    await shop.page.evaluate(`${editor}.querySelector('textarea').value`),
  ).toBe("Too slow");

  await rm(join(shop.project.folder, "tool/comments.json"));

  await reload();

  await expect.poll(readRemarks).toMatchObject([{ text: "Too slow" }]);
});
