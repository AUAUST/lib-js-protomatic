import { argument, command, forwardingCommand } from "@auaust/extendo";
import { helpNotes } from "@auaust/extendo/help";

const guide = [
  "Begin, from the project's directory, with `pnpm exec protomatic browser open <url>`.",
  "Then, each after `pnpm exec protomatic browser`: `snapshot` reads the page, a ref beside each element; `click <ref>` presses one; `resize 390 844` gives the page the size of a phone; `screenshot` photographs it; `console error` reads what failed; `close` ends.",
  "`browser --help` lists every command, each written `playwright-cli` there.",
  "Agents at work at once each pass a name of their own, `-s=<session>`, to every command.",
  "Files go to `.playwright-cli/`, which git ignores.",
  "`pnpm exec protomatic wait <folder>`, run in the background, ends with the comments the author sends next, each with the files and lines to edit.",
  "`pnpm exec protomatic check <folder>`, after each edit, tells the errors it left and what it changed in the page the author has open.",
  "`pnpm exec protomatic handle <folder> <id>...`, once the edits are in, marks the comments acted on as handled: their elements take new comments, and one its author changed since stays open.",
  "The comment layer stays out of each page opened; after `attach`, `reload` the page.",
].join(" ");

const folder = argument({
  name: "folder",
  description: "the folder the comments are saved in",
});

const browser = forwardingCommand({
  name: "browser",
  description: "Open, read, press and photograph a page in the installed Chrome, by any command of playwright-cli.",
  async action() {
    const { driveBrowser } = await import("#driver");

    return driveBrowser;
  },
});

const wait = command({
  name: "wait",
  description: "Wait for the author's next Send, print what it asks and where to edit, then end. A Send no run printed yet counts as the next.",
  arguments: [folder],
  async action() {
    const { reportNextSend } = await import("#reports");

    return reportNextSend;
  },
});

const check = command({
  name: "check",
  description: "Tell what the edits made since the last printed Send did: each error they left, which fails the command, and what changed of the commented elements and around them.",
  arguments: [folder],
  async action() {
    const { checkEdit } = await import("#checks");

    return checkEdit;
  },
});

const handle = command({
  name: "handle",
  description: "Mark comments as handled once acted on, which frees their elements for new ones. One changed since it was printed stays open.",
  arguments: [
    folder,
    argument({
      name: "id",
      description: "the id of a comment acted on, as `wait` prints it",
      variadic: true,
    }),
  ],
  async action() {
    const { handleComments } = await import("#comments");

    return handleComments;
  },
});

export const protomatic = command({
  name: "protomatic",
  description: "Design interfaces with agents: the browser an agent looks at the pages with, and the comments their author sends.",
  annotations: [helpNotes({ after: guide })],
  subcommands: [browser, wait, check, handle],
});
