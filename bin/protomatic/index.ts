import { argument, command, forwardingCommand, program } from "@auaust/extendo";
import { helpNotes } from "@auaust/extendo/help";

const folder = argument({
  name: "folder",
  description: "the folder the comments are saved in",
});

const browser = forwardingCommand({
  name: "browser",
  description: "Open, read, press and photograph a page in the installed Chrome, by any command of playwright-cli.",
  annotations: [
    helpNotes({
      consider: "To look at a page: begin, from the project's directory, with `pnpm exec protomatic browser open <url>`.",
      after: `Then, each after \`pnpm exec protomatic browser\`:
- \`snapshot\` reads the page, a ref beside each element
- \`click <ref>\` presses one
- \`resize 390 844\` gives the page the size of a phone
- \`screenshot\` photographs it
- \`console error\` reads what failed
- \`close\` ends
- \`--help\` lists every command, each written \`playwright-cli\` there

Agents at work at once each pass a name of their own, \`-s=<session>\`, to every command.
Files go to \`.playwright-cli/\`, which git ignores.
The comment layer stays out of each page opened; after \`attach\`, \`reload\` the page.`,
    }),
  ],
  async action() {
    const { driveBrowser } = await import("#driver");

    return driveBrowser;
  },
});

const wait = command({
  name: "wait",
  description: "Wait for the author's next Send, print what it asks and the files and lines to edit, then end.",
  annotations: [
    helpNotes({
      consider: "Run in the background, whenever the author may comment.",
      after: "A Send no run printed yet counts as the next.",
    }),
  ],
  arguments: [folder],
  async action() {
    const { reportNextSend } = await import("#reports");

    return reportNextSend;
  },
});

const check = command({
  name: "check",
  description: "Tell the errors left by the edits made since the last printed Send, and what they changed in the open page.",
  annotations: [
    helpNotes({
      consider: "After each edit.",
      after: "An error left fails the command. The changes told are those of the commented elements and around them.",
    }),
  ],
  arguments: [folder],
  async action() {
    const { checkEdit } = await import("#checks");

    return checkEdit;
  },
});

const handle = command({
  name: "handle",
  description: "Mark comments as handled, which frees their elements for new ones.",
  annotations: [
    helpNotes({
      consider: "Once the edits are in, for the comments acted on.",
      after: "A comment its author changed since it was printed stays open.",
    }),
  ],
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

export const protomatic = program({
  root: command({
    name: "protomatic",
    description: "Design interfaces with agents: the browser an agent looks at the pages with, and the comments their author sends.",
    subcommands: [browser, wait, check, handle],
  }),
});
