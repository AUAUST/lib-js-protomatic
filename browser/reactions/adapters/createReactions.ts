import type { Attachment } from "../../attachments/index.ts";
import type { Reaction } from "../../client/index.ts";
import { build, buildButton, buildShortcut } from "../../dom/index.ts";
import { presets } from "../constants.ts";

const style = `
.reactions div {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 8px;
}
.reactions div:empty {
  display: none;
}
.reactions button {
  padding: 0 8px;
}
.reactions [aria-pressed="true"] {
  background: light-dark(#222, #eee);
  color: light-dark(#fff, #111);
}
.reactions .good {
  background: light-dark(#d9f0dc, #1d4726);
}
.reactions .bad {
  background: light-dark(#fbdcd2, #5e2410);
}
.reactions .good[aria-pressed="true"] {
  background: light-dark(#1c6b2c, #8fe0a0);
}
.reactions .bad[aria-pressed="true"] {
  background: light-dark(#b83505, #ff9d78);
}
`;

const verdicts = { good: "Good", bad: "Bad" } as const;

interface Choice {
  text: string;
  className?: string;
  isPressed: boolean;
  choose: () => void;
}

function nameOf({ verdict, subject, point }: Reaction): string {
  return [verdicts[verdict], subject, point]
    .filter((part) => part !== null)
    .join(" · ");
}

export function createReactions(): Attachment {
  const chosen = build("div", { className: "chosen" });

  const rows = build("section", { ariaLabel: "Add a reaction" });

  const element = build("div", { className: "reactions" }, chosen, rows);

  let finished: readonly Reaction[] = [];

  let current: Reaction | null = null;

  function read(): { reactions: readonly Reaction[] } {
    return { reactions: current ? [...finished, current] : finished };
  }

  function change(next: Reaction | null): void {
    current = next;
    draw();
    element.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function finish(reaction: Reaction): void {
    finished = [
      ...finished.filter((other) => nameOf(other) !== nameOf(reaction)),
      reaction,
    ];

    change(null);
  }

  function choices(): readonly (readonly Choice[])[] {
    const verdictChoices = (["good", "bad"] as const).map((verdict) => ({
      text: verdicts[verdict],
      className: verdict,
      isPressed: current?.verdict === verdict,
      choose: () => {
        change(
          current?.verdict === verdict
            ? null
            : {
                verdict,
                subject: null,
                point: null,
              },
        );
      },
    }));

    if (!current) {
      return [verdictChoices];
    }

    const { verdict, subject } = current;

    const subjects = Object.keys(presets[verdict]).map((text) => ({
      text,
      isPressed: text === subject,
      choose: () => {
        change({
          verdict,
          subject: text === subject ? null : text,
          point: null,
        });
      },
    }));

    const points = subject === null ? [] : (presets[verdict][subject] ?? []);

    return [
      verdictChoices,
      subjects,
      points.map((point) => ({
        text: point,
        isPressed: false,
        choose: () =>
          finish({
            verdict,
            subject,
            point,
          }),
      })),
    ].filter((row) => row.length > 0);
  }

  function draw(): void {
    const root = element.getRootNode();

    const hadFocus = (
      root instanceof ShadowRoot && element.contains(root.activeElement)
    );

    chosen.replaceChildren(
      ...finished.map((reaction) => {
        const name = nameOf(reaction);

        return buildButton(
          `${name} ×`,
          () => {
            finished = finished.filter((other) => other !== reaction);
            change(current);
          },
          { className: reaction.verdict, ariaLabel: `Remove ${name}` },
        );
      }),
    );

    rows.replaceChildren(
      ...choices().map((row, depth, { length }) => {
        return build(
          "div",
          {},
          ...row.map(({ text, className = "", isPressed, choose }, index) => {
            const button = buildButton(text, choose, {
              className,
              ariaLabel: text,
              ariaPressed: String(isPressed),
            });

            if (depth === length - 1) {
              button.append(buildShortcut(String(index + 1)));
            }

            return button;
          }),
        );
      }),
    );

    if (hadFocus) {
      rows.lastElementChild
        ?.querySelector("button")
        ?.focus({ preventScroll: true });
    }
  }

  function takeKey(event: KeyboardEvent): boolean {
    const digit = /^Digit(?<digit>[1-9])$/u.exec(event.code)?.groups?.digit;

    if (
      digit === undefined ||
      !event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    ) {
      return false;
    }

    choices()
      .at(-1)
      ?.at(Number(digit) - 1)
      ?.choose();

    return true;
  }

  return {
    element,
    style,
    fill({ reactions }) {
      finished = reactions;
      current = null;
      draw();
    },
    read,
    isBlank: ({ reactions }) => reactions.length === 0,
    summarize: ({ reactions }) => reactions.map(nameOf).join(", "),
    takeKey,
  };
}
