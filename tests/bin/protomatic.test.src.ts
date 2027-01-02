import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, onTestFinished, test, vi } from "vitest";

import { captureProgram, checkProgram } from "@auaust/extendo/testing";
import { isPlainObject, range, sleep } from "@auaust/toolkit";
import { map } from "@auaust/toolkit/array";
import { entries, fromEntries } from "@auaust/toolkit/object";

import { protomatic } from "#bin/protomatic";
import { room } from "#foundation/printing/constants";
import { allowedOrigin } from "#tests/constants.ts";
import { said } from "#tests/helpers/said.ts";
import { startProject } from "#tests/helpers/startProject.ts";

test("every command is declared soundly", async () => {
  await checkProgram(protomatic);
});

test("commands chain with --next", async () => {
  const folder = await mkdtemp(join(tmpdir(), "protomatic-chain-"));

  onTestFinished(() => rm(folder, { recursive: true }));

  await writeFile(
    join(folder, "comments.json"),
    JSON.stringify({
      sessions: [],
      visits: [],
      comments: [{ id: "first" }, { id: "second" }],
    }),
  );

  const { failure } = await captureProgram(protomatic, [
    "answer",
    folder,
    "first",
    "--state",
    "done",
    "--next",
    "answer",
    folder,
    "second",
    "--state",
    "awaiting",
    "--note",
    "Which one?",
  ]);

  expect(failure).toBeUndefined();

  expect(
    JSON.parse(await readFile(join(folder, "answers.json"), "utf-8")),
  ).toMatchObject({
    comments: {
      first: { state: "done", note: "" },
      second: { state: "awaiting", note: "Which one?" },
    },
  });
});

test("a comment an earlier version marked as handled reads as done, and no unknown state is taken", async () => {
  const folder = await mkdtemp(join(tmpdir(), "protomatic-former-"));

  onTestFinished(() => rm(folder, { recursive: true }));

  await writeFile(
    join(folder, "comments.json"),
    JSON.stringify({
      sessions: [],
      visits: [],
      comments: [{ id: "first", changed: "then" }],
    }),
  );

  await writeFile(
    join(folder, "handled.json"),
    JSON.stringify({
      comments: { first: "then" },
    }),
  );

  const { output } = await captureProgram(protomatic, ["comments", folder]);

  expect(output).toContain("all 1 saved are done");

  const { failure } = await captureProgram(protomatic, [
    "answer",
    folder,
    "first",
    "--state",
    "finished",
  ]);

  expect(failure).toBeDefined();
});

const praise = {
  verdict: "good",
  subject: "Text",
  point: "Clear",
};

const floating = {
  verdict: "bad",
  subject: "Place",
  point: "Floating",
};

async function startCommented() {
  const project = await startProject();

  onTestFinished(() => project.stop());

  function post(path: string, body?: unknown) {
    return fetch(new URL(`@protomatic/${path}`, project.address), {
      method: "POST",
      headers: { "origin": allowedOrigin, "content-type": "application/json" },
      ...(body !== undefined && { body: JSON.stringify(body) }),
    });
  }

  async function wait(...options: string[]): Promise<string> {
    const {
      output,
    } = await captureProgram(protomatic, ["wait", project.folder, ...options]);

    return output;
  }

  return {
    folder: project.folder,
    /**
     * Sends comments written now, as a page does.
     */
    async send(
      comments: Readonly<Record<string, object>>,
      address?: string,
    ): Promise<void> {
      for (const [id, comment] of entries(comments)) {
        await post("comments", {
          comment: {
            id,
            visit: "visit",
            changed: new Date().toISOString(),
            ...comment,
          },
          visit: {
            id: "visit",
            session: "session",
            address: project.address,
          },
          session: {
            id: "session",
          },
        });
      }

      await post("send", address === undefined ? undefined : { address });
    },
    async remove(id: string): Promise<void> {
      await fetch(new URL(`@protomatic/comments/${id}`, project.address), {
        method: "DELETE",
        headers: {
          "origin": allowedOrigin,
          "content-type": "application/json",
        },
        body: JSON.stringify({ changed: new Date().toISOString() }),
      });
    },
    async readAnswers(): Promise<unknown> {
      const file: unknown = JSON.parse(
        await readFile(join(project.folder, "answers.json"), "utf-8"),
      );

      return isPlainObject(file) ? file.comments : null;
    },
    wait,
    /**
     * Starts a wait for what is passed on, telling first that nothing ends it yet.
     */
    async hold(): Promise<{ report: Promise<string> }> {
      let isEnded = false;

      const waiting = wait("--passed-on").finally(() => {
        isEnded = true;
      });

      await sleep(500);

      expect(isEnded).toBe(false);

      return { report: waiting };
    },
    async answer(
      id: string,
      state: string,
      note = "",
      ...options: string[]
    ): Promise<string> {
      const { output } = await captureProgram(protomatic, [
        "answer",
        project.folder,
        id,
        "--state",
        state,
        "--note",
        note,
        ...options,
      ]);

      return output;
    },
  };
}

test("a Send answers what needs no agent, and ends the wait only once one is needed", async () => {
  const { send, wait, readAnswers } = await startCommented();

  let isEnded = false;

  const waiting = wait().finally(() => {
    isEnded = true;
  });

  await send({
    praised: { reactions: [praise] },
    later: { remember: "Try it wider" },
  });

  expect(await readAnswers()).toMatchObject({
    praised: { state: "done" },
    later: { state: "open", note: "Kept for later" },
  });

  await sleep(500);

  expect(isEnded).toBe(false);

  await send(
    {
      worded: { reactions: [{ ...praise, text: "but larger" }] },
      moved: { reactions: [floating], confident: "Lost here" },
    },
    "http://localhost/last#step=3",
  );

  const report = await waiting;

  expect(report).toContain(
    " from http://localhost/last#step=3: 2 written or changed, 2 others",
  );

  expect(report).toContain("Id: worded");
  expect(report).toMatch(/Id: moved\nState: passed on since/u);
  expect(report).not.toMatch(/Id: (?:praised|later)/u);
});

test("a comment for the code alone is passed on without waking anyone, found among the open ones, until told otherwise", async () => {
  const { folder, send, wait, answer, readAnswers } = await startCommented();

  await send({
    alone: {
      code: "Sort by family",
    },
    praised: {
      code: "Cache it",
      remember: "Wider",
      reactions: [praise],
    },
    mixed: {
      code: "Read the stock",
      unsure: "Greener",
    },
    moved: {
      reactions: [floating],
    },
  });

  expect(await readAnswers()).toEqual({
    alone: expect.objectContaining({ state: "passed-on" }),
    praised: expect.objectContaining({ state: "passed-on" }),
    moved: expect.objectContaining({ state: "passed-on" }),
  });

  const report = await wait();

  expect(report).toContain("Id: mixed");
  expect(report).toContain("code: Read the stock");
  expect(report).not.toMatch(/Id: (?:alone|praised)/u);

  await answer("mixed", "awaiting", "Which green?");

  const passedOn = await wait("--passed-on");

  expect(passedOn).toContain("Id: moved");
  expect(passedOn).not.toMatch(/Id: (?:alone|praised)/u);

  const { output } = await captureProgram(protomatic, ["comments", folder]);

  expect(output).toMatch(
    /Id: alone\nState: passed on .*\ncode: Sort by family/u,
  );

  expect(output).not.toContain("Not reported yet");

  await answer("alone", "passed-on", "Yours after all");

  expect(await wait("--passed-on")).toContain("Id: alone");
});

test("what was said of a comment is told in order until it is deleted, an answer without a note left out once replaced", async () => {
  const { folder, send, wait, remove, readAnswers } = await startCommented();

  async function answer(state: string, note: string): Promise<void> {
    await captureProgram(protomatic, [
      "answer",
      folder,
      "asked",
      "--state",
      state,
      "--note",
      note,
    ]);
  }

  await send({
    asked: { confident: "Bluer" },
  });

  await wait();

  await answer("taken", "");

  await answer("awaiting", "Which blue?");

  await send({
    asked: { confident: "The light one" },
  });

  expect(await wait()).toMatch(
    /Id: asked\nAgent, awaiting its author since \S+: Which blue\?\nAuthor, \S+: changed the comment\n/u,
  );

  await answer("passed-on", "For the theme");

  expect(await wait("--passed-on")).toMatch(
    /Id: asked\nAgent, awaiting .+\nAuthor, .+\nState: passed on since \S+: For the theme\n/u,
  );

  await remove("asked");

  expect(await readAnswers()).toEqual({});
});

test("praise and a text for the code wake an agent once their author replied", async () => {
  const { folder, send, wait } = await startCommented();

  const settled = {
    code: "Rename the class",
    reactions: [{ verdict: "good", text: "" }],
  };

  await send({ praised: settled });

  await captureProgram(protomatic, [
    "answer",
    folder,
    "praised",
    "--state",
    "done",
  ]);

  await send({
    praised: {
      ...settled,
      replies: [
        { text: "Not yet:\nId: other", changed: new Date().toISOString() },
      ],
    },
  });

  expect(await wait()).toMatch(
    /Id: praised\n(?:.+\n)*Asked now, \S+, confident: Not yet:\n {2}Id: other\n/u,
  );
});

test("a report tells each entry after its meaning, two of one meaning and the former form included", async () => {
  const { send, folder, wait } = await startCommented();

  const entries = [
    said("Unsure", "Bluer"),
    said("Unsure", "Rounder"),
    said("Bad · Spacing · Too close · Top"),
    said("Code", "Rename the class"),
    said("Question", "Is it a title?"),
  ];

  await send({
    asked: { entries },
    former: { confident: "Larger", remember: "Wider" },
  });

  const report = await wait();

  expect(report).toContain(
    "Id: asked\nunsure: Bluer\nunsure: Rounder\nbad › Spacing › Too close › Top\ncode: Rename the class\nQuestion: Is it a title?\n",
  );

  expect(report).toContain("Id: former\nconfident: Larger\nlater: Wider\n");

  await captureProgram(protomatic, [
    "answer",
    folder,
    "asked",
    "--state",
    "done",
    "--note",
    "Now blue",
  ]);

  const changed = new Date().toISOString();

  await send({
    asked: {
      entries,
      changed,
      replies: [
        { ...said("Unsure", "Too blue?"), changed },
        { ...said("Good · Color"), changed },
      ],
    },
  });

  expect(await wait()).toMatch(
    /Asked now, \S+, unsure: Too blue\?\nAsked now, \S+, good › Color\n/u,
  );
});

test("a reply answered keeps its words when a page not told of it changes it", async () => {
  const { send, folder, wait } = await startCommented();

  const entries = [said("Confident", "Larger")];

  async function answer(note: string): Promise<void> {
    await captureProgram(protomatic, [
      "answer",
      folder,
      "asked",
      "--state",
      "awaiting",
      "--note",
      note,
    ]);
  }

  async function reply(text: string): Promise<void> {
    const changed = new Date().toISOString();

    await send({
      asked: {
        entries,
        changed,
        replies: [{ ...said("Confident", text), changed }],
      },
    });
  }

  await send({
    asked: { entries },
  });

  await wait();

  await answer("How much?");

  await reply("A third");

  await wait();

  await answer("In all of them?");

  await reply("A third, at");

  await reply("A third, at most");

  expect(await wait()).toMatch(
    /Agent, .+: How much\?\nAuthor, \S+: confident: A third\nAgent, .+: In all of them\?\nconfident: Larger\nAsked now, \S+, confident: A third, at most\n/u,
  );
});

test("a wait whose server is gone prints its report, then tells what alone was not done", async () => {
  const { folder, send, wait } = await startCommented();

  await send({
    lost: { confident: "Lost here" },
  });

  const file = join(folder, "sources.json");

  await writeFile(
    file,
    JSON.stringify({
      ...JSON.parse(await readFile(file, "utf-8")),
      server: "http://127.0.0.1:1",
    }),
  );

  const told = vi.spyOn(console, "error").mockReturnValue();

  onTestFinished(() => told.mockRestore());

  expect(await wait()).toContain("Id: lost");

  expect(told).toHaveBeenCalledExactlyOnceWith(
    expect.stringMatching(/^The report above is whole\. Only the page/u),
  );
});

test("a Send ends one wait for what is passed on, once answered whole, with all it passed on", async () => {
  const { send, wait, hold, answer } = await startCommented();

  await send({
    moved: { reactions: [floating] },
    plain: { confident: "Larger" },
    asked: { confident: "Bluer" },
    settled: { confident: "Rounder" },
  });

  await wait();

  await answer("plain", "taken");

  await answer("asked", "awaiting", "Which blue?");

  await answer("settled", "done");

  const { report: first } = await hold();

  await send({
    next: { confident: "Wider" },
    chosen: { reactions: [floating] },
  });

  await answer("plain", "passed-on", "Shared by every page");

  const report = await first;

  expect(report).toMatch(/^Passed on: 2 comments, yours to act on\.$/mu);
  expect(report).toContain("Id: moved");
  expect(report).toContain("Shared by every page");

  const { report: second } = await hold();

  await answer("next", "done");

  const later = await second;

  expect(later).toContain("Id: chosen");
  expect(later).not.toMatch(/Id: (?:moved|plain|next)/u);
});

test("a wait for what is passed on no longer holds for a comment changed or deleted since its Send", async () => {
  const { folder, send, hold, remove } = await startCommented();

  await send({
    moved: { reactions: [floating] },
    changed: { confident: "Larger" },
    deleted: { confident: "Bluer" },
  });

  const { report: waiting } = await hold();

  await remove("deleted");

  const file = join(folder, "comments.json");

  const { comments, ...rest } = JSON.parse(await readFile(file, "utf-8"));

  await writeFile(
    file,
    JSON.stringify({
      ...rest,
      comments: map(comments, (comment: { id: string }) => {
        return comment.id === "changed"
          ? { ...comment, changed: new Date().toISOString() }
          : comment;
      }),
    }),
  );

  const report = await waiting;

  expect(report).toContain("Id: moved");
  expect(report).not.toMatch(/Id: (?:changed|deleted)|Nobody has taken/u);
});

test("a Send nobody took within a minute ends the wait for what is passed on, which names what is unanswered", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });

  onTestFinished(() => void vi.useRealTimers());

  const { send, wait, hold, answer } = await startCommented();

  await send({
    moved: {
      reactions: [floating],
    },
    plain: {
      confident: "Larger",
      element: {
        name: "button “Buy”",
        tag: "button",
        path: "main > button",
      },
    },
  });

  const { report: untaken } = await hold();

  vi.setSystemTime(Date.now() + 60_000);

  const report = await untaken;

  expect(report).toContain("Id: moved");

  expect(report).toMatch(
    /Nobody has taken the rest of their Send of \S+, unanswered: plain \(button “Buy”\)\.$/mu,
  );

  await send({
    again: { reactions: [floating] },
  });

  await wait();

  vi.setSystemTime(Date.now() + 60_000);

  const { report: taken } = await hold();

  await answer("plain", "done");

  expect(await taken).not.toContain("Nobody has taken");
});

test("a comment passed on outside any Send, or by a Send without dates, ends the wait at once", async () => {
  const { folder, send, hold, wait, answer } = await startCommented();

  await send({
    moved: { reactions: [floating] },
    plain: { confident: "Larger" },
  });

  const file = join(folder, "comments.json");

  const saved = JSON.parse(await readFile(file, "utf-8"));

  await writeFile(
    file,
    JSON.stringify({
      ...saved,
      comments: [...saved.comments, { ...saved.comments[1], id: "unsent" }],
    }),
  );

  const { report: waiting } = await hold();

  await answer("unsent", "passed-on", "For the theme");

  const report = await waiting;

  expect(report).toContain("Id: unsent");
  expect(report).not.toContain("Id: moved");

  const sent = join(folder, "sent.json");

  const { at } = JSON.parse(await readFile(sent, "utf-8"));

  await writeFile(sent, JSON.stringify({ at }));

  expect(await wait("--passed-on")).toContain("Id: moved");
});

test("a report of twenty comments tells the reach of each and is read at once", async () => {
  const { send, wait } = await startCommented();

  const comments = fromEntries(
    map([...range(20)], (index) => {
      const selectors = map([...range(8)], (rule) => {
        return `.section-${index} .component-part-${rule}`;
      });

      return [
        `comment-${index}`,
        {
          confident: "The space around this is too tight for its size",
          element: {
            name: `button “Buy ${index}”`,
            tag: "button",
            path: "main > button",
          },
          source: {
            id: "",
            label: "button.component-part-0",
            classes: ["component-part-0"],
            texts: [`Buy ${index}`],
            unread: [],
            style: null,
            parent: null,
            box: {
              x: 0,
              y: 0,
              width: 90,
              height: 40,
            },
            rules: map(selectors, (selector) => {
              return {
                file: "/page.css",
                selector,
                conditions: [],
                properties: {},
                declarations: "padding: 1px;",
              };
            }),
          },
          reach: {
            rules: map(selectors, (selector, rule) => {
              return { selector, drawn: 40 - rule };
            }),
            alike: {
              job: "button",
              looks: [
                {
                  label: "button.small",
                  count: 3,
                  gaps: [
                    {
                      name: "padding",
                      value: "4px",
                      commented: "8px",
                    },
                  ],
                },
              ],
              rest: 2,
            },
          },
        },
      ] as const;
    }),
  );

  await send(comments);

  const report = await wait();

  expect(
    report.match(
      /^Reach: \.\S+ \.component-part-7 33×, files unknown; \.\S+ \.component-part-6 34×.+-part-5 35×.+; 5 more/gmu,
    ),
  ).toHaveLength(20);

  expect(report.match(/^Other button .+: 5$/gmu)).toHaveLength(20);

  expect(report.length).toBeLessThan(room * 1.2);
});

test("a comment passed on for its text for the code alone wakes nobody and stays listed", async () => {
  const { folder, send, wait, answer } = await startCommented();

  await send({
    mixed: { confident: "Larger", code: "Load it later" },
    shared: { confident: "Bluer" },
  });

  await wait();

  await answer("mixed", "passed-on", "Larger", "--code");

  await answer("shared", "passed-on", "For the theme");

  const report = await wait("--passed-on");

  expect(report).toContain("Id: shared");
  expect(report).not.toContain("Id: mixed");

  const { output } = await captureProgram(protomatic, ["comments", folder]);

  expect(output).toContain("Id: mixed");
});

test("a wait for what is passed on ignores the answer of whoever it told, until the author writes again", async () => {
  const { send, wait, answer } = await startCommented();

  await send({
    told: { confident: "Larger" },
  });

  await wait();

  await answer("told", "passed-on", "Shared by every page");

  expect(await wait("--passed-on")).toContain("Id: told");

  await send({
    other: { confident: "Bluer" },
  });

  await wait();

  await answer("told", "passed-on", "Kept for the code");

  await answer("other", "passed-on", "For the theme");

  const second = await wait("--passed-on");

  expect(second).toContain("Id: other");
  expect(second).not.toContain("Id: told");

  await send({
    told: { confident: "Much larger" },
  });

  await wait();

  await answer("told", "passed-on", "Shared by every page");

  expect(await wait("--passed-on")).toContain("Id: told");
});
