import {
  argument,
  command,
  forwardingCommand,
  option,
  program,
} from "@auaust/extendo";
import { helpNotes } from "@auaust/extendo/help";
import { awaitAll } from "@auaust/toolkit/async";

import { answerStates, variantParameter } from "#exchange/constants";

const folder = argument({
  name: "folder",
  description: "the folder the comments are saved in",
});

const browser = forwardingCommand({
  name: "browser",
  description: "Open, read, press and photograph a page in the installed Chrome, by any command of playwright-cli.",
  annotations: [
    helpNotes({
      consider: "To look at a page: begin, from the project's directory, with `pnpm protomatic browser open <url>`.",
      after: `Then, each after \`pnpm protomatic browser\`:
- \`snapshot\` reads the page, a ref beside each element
- \`click <ref>\` presses one
- \`resize 390 844\` gives the page the size of a phone
- \`screenshot\` photographs it
- \`console error\` reads what failed
- \`close\` ends
- \`--help\` lists every command, each written \`playwright-cli\` there

Agents at work at once each pass a name of their own, \`-s=<session>\`, to every command.
Files go to \`.playwright-cli/\`, which git ignores.
The comment layer stays out of each page opened; after \`attach\`, \`reload\` the page.

To try a page as its author does, its variants, personas and actions, picking and commenting included, \`open <url> --try\` keeps the bar and the persona's card for the whole session, on the author's own server. What you write stays in that page alone, forgotten once it reloads or is left: nothing is saved, \`Send\` is refused, the author's comments do not show, and the page never answers \`check\`. Add \`--mobile\` to open the page on a phone, where the bar and the card behave differently; \`click\` still presses there as a mouse, not a finger. While picking, the layer covers the page: press an element at its point, by \`mousemove <x> <y>\`, \`mousedown\` then \`mouseup\`. With \`--mobile\`, tap instead, \`click\` not beginning a pick: \`run-code "async (page) => { await page.getByRole('menuitem', { name: 'Pick' }).tap(); await page.touchscreen.tap(<x>, <y>); }"\`, then \`Pick\` again where the bar asks for it.

Where the page declares variants, its address names the one it shows, with or without the layer: \`goto '<url>?${variantParameter}=<name>'\`.

To try what is saved, sent or answered, \`open <url> --layer\` keeps the whole layer for the session. Its comments are saved in the folder the server of the page names, and the page answers \`check\` as its author's would: open it only on a server with a folder of its own, never on the author's.

What may surprise:
- \`screenshot --full-page\` draws sticky and fixed elements where the page was scrolled: scroll to its top first, or photograph the window or one element
- \`clear-color-scheme\` follows the system, where a new session opens light: go back with \`set-color-scheme light\`
- \`console error\` keeps every error since the page loaded, steps changed by script included, and may place logged ones at \`@vite/client\`, which relays them: run \`console error --clear\` before each step, and find a logged one by its text`,
    }),
  ],
  async action() {
    const { driveBrowser } = await import("#driving/driver");

    return driveBrowser;
  },
});

const wait = command({
  name: "wait",
  description: "Wait for the author's next Send asking something, print it with the files and lines to edit, then end.",
  annotations: [
    helpNotes({
      consider: "Run in the background, whenever the author may comment. Leave its output to that task, neither redirected nor piped.",
      after: `A Send no run printed yet counts as the next. For a report already printed, run \`comments\`.
A Send of praise without a word, or of texts for later or for the code alone, ends nothing, with \`--passed-on\` too: Protomatic answers it. A "Floating" reaction is printed as already passed on.
With \`--passed-on\`, it holds for the Send its comments came in, whichever follows, and ends once each of them is answered with another state than \`taken\`, changed or deleted, printing all that Send passed on, at the Send or by \`answer\` without \`--code\`; a Send passing nothing on never ends it. When no run without it printed the Send within a minute, it ends with what is passed on and names the comments unanswered. What is passed on outside any Send ends it at once. Both kinds of run can wait at once, one of each.
Its last line tells how many remarks on Protomatic itself are open, if any.`,
    }),
  ],
  arguments: [folder],
  options: [
    option({
      name: "passed-on",
      type: "boolean",
      description: "wait for the comments passed on alone",
    }),
  ],
  async action() {
    const [
      { reportNextSend, reportPassedOn },
      { announceRemarks },
    ] = await awaitAll([
      import("#reporting/reports"),
      import("#reporting/remarks"),
    ]);

    return async (
      path: string,
      { passedOn }: { passedOn: boolean | undefined },
    ) => {
      await (passedOn ? reportPassedOn(path) : reportNextSend(path));

      await announceRemarks(path);
    };
  },
});

const comments = command({
  name: "comments",
  description: "Print the comments not done, each with its state, its note and the files and lines to edit as they stand now, then end.",
  annotations: [
    helpNotes({
      consider: "To take up comments `wait` already printed: in a new session, or once their report is lost.",
      after: `Those \`wait\` has not printed as they stand come last, apart: their author may still be writing them.
It needs no development server, and changes nothing: the next \`wait\` prints what it would have.`,
    }),
  ],
  arguments: [folder],
  async action() {
    const { reportOpen } = await import("#reporting/reports");

    return reportOpen;
  },
});

const remarks = command({
  name: "remarks",
  description: "Print what the author said of Protomatic itself, apart from the design, then end.",
  annotations: [
    helpNotes({
      consider: "To tell whoever maintains Protomatic, once `wait` says some are open.",
      after: `None asks anything of the design. Mark those forwarded with \`answer\`, on the folder the last line names: they are no longer printed nor counted.
One its author changed since it was printed stays open.`,
    }),
  ],
  arguments: [folder],
  async action() {
    const { reportRemarks } = await import("#reporting/remarks");

    return reportRemarks;
  },
});

const styles = command({
  name: "styles",
  description: "Print a saved comment with all the styles of its element, whole.",
  annotations: [
    helpNotes({
      consider: "When `wait` says it shortened them.",
    }),
  ],
  arguments: [
    folder,
    argument({
      name: "id",
      description: "the id of the comment, as `wait` prints it",
    }),
  ],
  async action() {
    const { reportStyles } = await import("#reporting/reports");

    return reportStyles;
  },
});

const step = command({
  name: "step",
  description: "Put the browser of `protomatic browser` on the step a comment was left on: its answers, window and color scheme.",
  annotations: [
    helpNotes({
      consider: "To look at a commented step, or to go on from it with other answers.",
      after: `Then go on with \`pnpm protomatic browser\`, passing the same \`-s=<session>\` if any. An open session of that name starts over.
What the page keeps in its address, session and local storage comes back, as on a reload; what it writes only as it is left, or keeps nowhere, does not.
The session has no history before that step: to try back and forward, walk there from the first one.`,
    }),
  ],
  arguments: [
    folder,
    argument({
      name: "id",
      description: "the id of the comment, as `wait` prints it",
    }),
  ],
  options: [
    option({
      name: "session",
      type: "string",
      short: "s",
      description: "the browser session to put there",
    }),
  ],
  async action() {
    const { openStep } = await import("#driving/steps");

    return openStep;
  },
});

const check = command({
  name: "check",
  description: "Tell the errors left by the edits, and what they changed on every step still commented since its comment was printed.",
  annotations: [
    helpNotes({
      consider: "After each edit.",
      after: `An error left fails the command. The changes told are those of the elements of each comment printed and not done yet, since the first Send that printed it as it is now written; a later Send changes nothing to it.
Each page the author has open answers for those it shows, signed in as they are; one the edit left stale reloads first, what they are writing in the layer kept. Each other step is opened out of sight, as \`step\` restores it, without cookies: where a password or a sign-in may stand in its place, the check says so.
"since the comment" compares with the text and box the comment saved; what follows "now" is only how the element stands.`,
    }),
  ],
  arguments: [folder],
  async action() {
    const { checkEdit } = await import("#reporting/checks");

    return checkEdit;
  },
});

const reload = command({
  name: "reload",
  description: "Reload every page open on the server the comments came from, then end.",
  annotations: [
    helpNotes({
      consider: "When the author must judge an edit their page does not show. `check` reloads a stale page itself.",
      after: `What they are writing in the layer is kept, and its panel opens again. The command fails when a page is not back in time, one asking to confirm before it is left for instance.`,
    }),
  ],
  arguments: [folder],
  async action() {
    const { reloadPages } = await import("#reporting/checks");

    return reloadPages;
  },
});

const proofs = command({
  name: "proofs",
  description: "List the edits still standing as proofs, failing while there is any.",
  annotations: [
    helpNotes({
      consider: "Before closing a round or committing its edits.",
      after: `A proof leaves the list once its comment is answered \`done\` without \`--proof\`: written cleanly as its author kept it, taken out as they dropped it, or replaced.`,
    }),
  ],
  arguments: [folder],
  async action() {
    const { reportProofs } = await import("#reporting/reports");

    return reportProofs;
  },
});

const answer = command({
  name: "answer",
  description: "Tell the author where comments stand, in the page they have open: taken, done, passed on or awaiting them.",
  annotations: [
    helpNotes({
      consider: "As a comment is taken up, once its edits are in, or when it needs its author or someone else.",
      after: `- \`taken\`: someone is acting on it
- \`done\`: nothing is left to do, and its element takes a new comment. Its author keeps or drops what was done, and a \`done\` answering that closes it
- \`passed-on\`: someone else will act on it
- \`awaiting\`: its author must answer the note
- \`open\`: nobody has it any more

With \`--proof\`, the edit looks right by the quickest means, a local override beside what stood: write the id of its comment in it, as a code comment, for any agent to find it. Once kept it is written cleanly, and \`proofs\` lists it until then.

With \`--code\`, only its text for the code is left: \`wait --passed-on\` does not end for it, and \`comments\` keeps listing it.

Each answer replaces the one before. The element of a comment passed on or awaiting its author takes a new one too.
A comment its author changed since it was printed stays open, and \`wait\` prints it again.
For remarks on Protomatic, the folder is \`<folder>/tool\`, with the ids \`remarks\` prints.`,
    }),
  ],
  arguments: [
    folder,
    argument({
      name: "id",
      description: "the id of a comment, as `wait` prints it",
      variadic: true,
    }),
  ],
  options: [
    option({
      name: "state",
      type: "string",
      description: "where the comments stand",
      choices: answerStates,
      required: true,
    }),
    option({
      name: "note",
      type: "string",
      description: "a short text for the author, such as what changed or a question",
      default: "",
    }),
    option({
      name: "proof",
      type: "boolean",
      description: "with `done`, the edit is a proof, to write cleanly once kept",
    }),
    option({
      name: "code",
      type: "boolean",
      description: "with `passed-on`, only text for the code is left",
    }),
  ],
  async action() {
    const { answerComments } = await import("#records/comments");

    return answerComments;
  },
});

export const protomatic = program({
  root: command({
    name: "protomatic",
    description: "Design interfaces with agents: the browser an agent looks at the pages with, and the comments their author sends.",
    subcommands: [
      browser,
      wait,
      comments,
      remarks,
      styles,
      step,
      check,
      reload,
      proofs,
      answer,
    ],
  }),
});
