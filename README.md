# Protomatic

What it takes to design interfaces with agents. Today it holds the `designer` skill, by which an agent designs with you in rounds, and its comment layer: a Vite plugin that loads a layer over the pages of a project in development, where the author comments on any element, and saves the comments in the project's own files for an agent to read. Its `protomatic browser` command is the browser that agent looks at the pages with, `protomatic wait` and `protomatic check` tell it what the author sends and what its edits did, and `protomatic answer` tells the author where each comment stands.

## Set it up

```sh
pnpm add -D @auaust/protomatic
```

```ts
import { protomatic } from "@auaust/protomatic";

export default defineConfig({
  plugins: [protomatic({ folder: "design/comments" })],
});
```

`folder` is relative to Vite's root. The plugin runs in the development server only, so a build never holds the layer.

- **Pages Vite serves** need nothing else.
- **Pages another server renders** need nothing else either when they load `/@vite/client` from Vite, as its backend integrations do. The page's origin must be one `server.cors` allows; any other is refused.
- **Pages with no build** load the layer from the address of the development server, whose `server.cors` allows their origin:

```html
<script src="http://localhost:5173/@protomatic/overlay.js" crossorigin></script>
```

The layer saves beside the script's own address, unless `data-address` gives another.

### Judging from a phone

A phone on the same network opens the pages by the computer's address, and its comments are saved with the others. Vite listens to the network once told to:

```ts
server: { host: true },
```

- **Pages Vite serves** need nothing else: open the `Network` address Vite prints.
- **Pages another server renders** need three more settings, `192.168.1.20` standing for the computer's address: that server listens to the network too, its pages load `/@vite/client` from `http://192.168.1.20:5173` rather than from `localhost`, which on the phone is the phone itself, and `server.cors` allows the origin the phone opens them at, as `cors: { origin: "http://192.168.1.20:8000" }`. A page with no build takes the same address in its `<script>`.

**Anyone on the network then reaches the server**: the sources it serves, the comments and their saving. Do it on a network you trust, and take `host` out once done.

## Adding the designer skill

List the package in `extensions`: in `.config/engrenage.ts` where the project uses engrenage, otherwise in `.config/metalbrain.ts`.

```ts
extensions: ["@auaust/protomatic"],
```

Then install the skill, which each later sync keeps up to date:

```sh
pnpm metalbrain agents skills add designer
pnpm metalbrain sync
```

The first sync asks you to approve the skill's word cap. Only you start the skill, with `/designer`.

### Where a round lives

A round is part of the project it designs, tracked with it:

```
src/                      the product: variants of a page stand in its code during a round, behind import.meta.env.DEV
sketches/                 the rounds' environment, linted, its own Vite root; only for what the product lacks
└─ gift-wrapping/         one prototype, importing no other and imported by nothing, deleted once built and its comments for the code reviewed
   └─ comments/           its comments and answers, tracked
design/comments/          the comments on the product's own pages, tracked
```

- **Variants** are declared by the page (see [Declaring personas, variants and actions](#declaring-personas-variants-and-actions)). A choice deletes the losers, and the last one left becomes the page.
- **A comments' folder** ignores by itself what belongs to one machine (see [Tracking the comments](#tracking-the-comments)). On pages showing a real account, name first [what is private](#keeping-data-private).

### Letting an agent answer each Send

During a round, the skill starts an agent that waits for each `Send`, edits the page and answers each comment on it, while your session takes up only what it passes on. It runs in the background, so allow its commands beforehand in the project's `.claude/settings.json`, with the folders it edits:

```json
{
  "permissions": {
    "allow": ["Bash(pnpm protomatic *)", "Edit(/src/**)"]
  }
}
```

## Giving the agent a browser

`protomatic browser` opens a page in the installed Chrome, reads it, presses it and photographs it, one command at a time. It downloads no browser.

```sh
pnpm protomatic browser open http://localhost:5173/
pnpm protomatic browser snapshot
pnpm protomatic browser click "getByRole('button', { name: 'Buy' })"
pnpm protomatic browser screenshot
pnpm protomatic browser close
```

Whatever follows `browser`, `--try` and `--layer` aside, reaches [`playwright-cli`](https://github.com/microsoft/playwright-cli), its options included, which reads its configuration in `.playwright/cli.config.json`. `protomatic --help` tells an agent how to begin and how to open a page on one of its variants, `protomatic browser --help` lists every command.

- **The comment layer** stays out of each page it opens, so the agent neither sees it nor leaves comments. A page already open when the agent runs `attach` keeps it until `reload`. `open <url> --layer` lets it in for the whole session, to try what is saved, sent or answered: what is commented there is saved in the folder the server of the page names, and the page answers `check` as its author's would, so do it only on a server with a folder of its own.
- **A page is tried as its author does** with `open <url> --try`, on the server they use: the bar and its handle stand in each page of the session, with picking and commenting, the variants, the personas, their card and Restart, the actions and the buttons marked as tools. What is written there is held by that page alone, its panel saying so, and forgotten once the page reloads or is left. Nothing of it reaches the server, its folder, the browser's storage or the other pages, `Send` is refused with the reason, the author's own comments do not show, and the page never answers `check`. `--mobile` opens it as on a phone. `--try` and `--layer` exclude each other.
- **Several agents at once** each pass a name of their own, `-s=<session>`, to every command.
- **Its files** go to `.playwright-cli/`, which git ignores. One saved elsewhere with `--filename` counts as a change of the code in the visits.

## Waking the agent on a Send

```sh
pnpm protomatic wait design/comments
```

It ends at the author's next `Send` holding a comment to act on, printing a report an agent can act on without searching: the address the author sent from, the comments written or changed since the last one reported, in the order they were written, and how many others there are.

Protomatic answers at the `Send`, in the page, what needs no agent to read it first:

| Comment                                     | Its state   | Ends `wait`            |
| ------------------------------------------- | ----------- | ---------------------- |
| Good reactions alone, without a word        | `done`      | No                     |
| Later alone                                 | `open`      | No                     |
| Code, with nothing else asked now           | `passed-on` | No                     |
| Holding the reaction Bad › Place › Floating | `passed-on` | Yes, told as passed on |
| Keep or Drop, given on a variant            | `passed-on` | Yes, told as passed on |

- **A Send made before it starts** counts as the next one when no run has printed it. A run stopped before it printed loses nothing.
- **`--passed-on`** waits for the comments passed on alone, at a `Send` or by `protomatic answer`, those for the code left out unless an answer passes them on without `--code`. One agent can then wait for each `Send`, another one for what the first passes on.
  - It ends once the `Send` they came in is answered whole, printing in one report all it passed on. It no longer waits for a comment answered with any state but `taken`, changed since or deleted, and a later `Send` never delays it.
  - When no `wait` without the option printed that `Send` within a minute, it ends with what is passed on, naming the comments unanswered and saying nobody has taken them.
  - A comment passed on outside any `Send` ends it at once.
- **The verdicts on variants** come first: those kept, dropped and without any, each with its texts, those reported before included. One without a verdict is not dropped.
- **Each comment** comes with its id, texts, reactions, page, window and facts.
- **Its element, and the parent laying it out,** come with their box and the rules applying to them, each as the `file:line` of its first declaration, with its declarations as the source writes them, `:line` before each one on another line, then the value there of the custom properties they use. Resets, and rules every element matches, are left out.
- **`Written`** is where the text of the element is in the code, or else its id, data attribute, class or custom element, or else those of the nearest element around it. Of an element holding several texts, its own names come first when no text is written beside them, the place of the text told after them. Several places are said to be several; past three, they are only counted, none being named. Files the page did not load are named only when none it loaded matches, and said as such: first those the server ran to draw its pages, then, by a whole text of three words or more alone, any file. A page written by another server than the project's Vite tells nothing of the files behind it, so nothing is said of their loading. A file git ignores is never named, as a build would write over it.
- **`Reach of its rules`** is how many elements of the page each rule of the element draws, those hidden included, and which files of the project use it, found by the names it selects by. Files that may use it too, composing such a name or writing it in part, are told apart, and a rule selecting by no name is said to have unknown uses.
- **`Other … of the page`** are the elements shown with the same role, tag or first class whose size, spacing or color differs, each look with its values and those of the element. It recommends nothing: whether a shared look may change is for the project to say.
- **`Scripts naming it`** are those of the page writing the element's names or those of what holds it, the likeliest to decide it first.
- **A long report** shortens styles first, to about 9,000 characters: each comment keeps its texts, id, page and places to edit, and `pnpm protomatic styles <folder> <id>` prints one with its styles and reach whole. Past that, `Reach` keeps the three rules drawing the fewest elements, as `12×, 3+ files`, `+` where others may use it: a change to the element most likely lands on one of them.
- **`Not found`** gives the cause: styles generated or rewritten by a build, built by a script, or served from elsewhere. Rules of a `<style>` element of the page are searched in those every file of the project writes, whatever server wrote the page.

- **Part of a text** written at the place named, the rest coming from code, shows the line itself.
- **`On a scale`** names the steps next to each one in use, on the scales the project declares.

Rules are read when the element is picked, files when the report is printed. Rules on pseudo-elements are not reported.

## Reading the open comments again

```sh
pnpm protomatic comments design/comments
```

It prints at once, as often as it is run, every comment not done, or changed since it was, with its state and note, as `protomatic wait` prints them, their files read anew. A session takes up by it what another one was told.

- **Those no `wait` printed as they stand** come last, apart: their author may still be writing them.
- **It changes nothing**: the next `protomatic wait` prints what it would have.
- **It needs no development server.** Before the first `Send`, it cannot tell the places to edit.

- **Those for the code** hold a line starting with `code:`, whether passed on at their Send or also asking something of the design. Their ids alone, each before its text:

  ```sh
  pnpm protomatic comments design/comments | grep -E '^(Id|code): ' | grep -B 1 '^code: '
  ```

## Reaching a commented step again

```sh
pnpm protomatic step design/comments mfx1c2-k3j9qa -s=mine
pnpm protomatic browser -s=mine snapshot
```

It starts a session of `protomatic browser` on the step the comment was left on: its address, the answers the page had kept, its window size and color scheme. Another answer then costs only the presses that differ. `-s=<session>` is optional; an open session of that name starts over.

- **What comes back** is what the page keeps in its address, `sessionStorage` and `localStorage`, there before any of its scripts run, and the page sees a reload. A page takes part by keeping its step and answers there as they change, and restoring them on a reload. What it writes only as it is left, or keeps nowhere, is not restored.
- **That state may hold a sign-in**, so it never joins the comments: the server keeps it in Vite's cache folder, out of git, readable by its owner alone, and removes it with its comment. The paths of the files the page had loaded, which the report ranks the code by, are kept there too; without them, the scripts named in the page's own file stand in.
- **Storage the project keeps private** is not restored, the keys left out being named.
- **A step reopening on another page**, a sign-in for instance, cookies never being kept, is told with the address and title reached: the page its author has open can then answer for it. An address the page rewrites itself is told as such.
- **A page at its own address where nothing commented is recognised for certain** is told as maybe not the step, a password being perhaps asked there: `protomatic check` measures the page its author has open. For a comment on the whole page, the title it had is looked for instead.
- **A state gone missing**, or never kept by an earlier version, is told, and the page opened at its address alone.

## Answering comments

```sh
pnpm protomatic answer design/comments mfx1c2-k3j9qa mfx1d8-p0z4rt --state done
pnpm protomatic answer design/comments mfx1e4-a7c2bn --state awaiting --note "Which of the two blues?"
```

It tells the author where comments stand, in the page they have open, within a second and without a reload: on the mark of each comment, which tells the note once pointed at, in the list, and right above the field of its panel, where it stays while its author writes.

| State       | Tells                                                       | Closes the comment | Its element takes a new one |
| ----------- | ----------------------------------------------------------- | ------------------ | --------------------------- |
| `open`      | Nobody has it, as before any answer                         | No                 | No                          |
| `taken`     | Someone is acting on it                                     | No                 | No                          |
| `passed-on` | Someone else will act on it                                 | No                 | Yes                         |
| `awaiting`  | Its author must answer the note, by replying in the comment | No                 | No                          |
| `done`      | Nothing is left to do but for its author to judge it        | Once judged        | Yes                         |

`--note` adds a short text, and each answer replaces the one before, which stays told with the comment where it held a note or told an edit. The report of `protomatic wait` ends with the command answering comments as done, for the agent to name those it acted on. It prints those answered, and those staying open as their author wrote since. An id the folder does not hold, or an unknown state, fails the command, which then answers none.

- **Only done handles a comment**: it leaves `protomatic comments`, `protomatic check` and the count of comments. The others stay in them.
- **Its author judges what was done**: the comment keeps a quieter mark, `✓`, telling the note, until they press **Keep** or **Drop** in its panel, which closes it, or reply to adjust. Those to judge are counted and listed apart, after the questions. One Protomatic answered itself, such as praise, or done under an earlier version, asks nothing.
- **Keep** tells that the change holds, **Drop** that its direction was wrong. Either waits for `Send`, and pressed again, the comment opened from the list, is taken back, the panel staying open and the comment being handled as before; taken back once a report told it, that waits for `Send` too, for the agent to undo what it did for it. It stands until taken back or answered, whatever is written in the comment before the `Send` or after: those words, a reply included, go to the agent with it, as its reason. The mark goes, the list tells which was given, and the report of `protomatic wait` tells it in the heading and as what the comment asks now. The `done` answering it closes the comment for good.
- **`--proof`**, with `--state done`, tells that the edit looks right by the quickest means, a local override beside what stood, holding the id of its comment as a code comment. Kept, it is written cleanly; dropped, it is taken out. `pnpm protomatic proofs design/comments` lists those left and fails while there is any. Deleting a comment takes its proof off that list, not out of the code.
- **`--code`**, with `--state passed-on`, tells that the design of the comment is settled and only its text for the code is left: `protomatic wait --passed-on` does not end for it, and it stays in `protomatic comments`.
- **None is reported again** by `protomatic wait`, whatever its state, unless its author changes it. `protomatic wait --passed-on` reports one passed on once, and again only once its author changed it: an answer given to what it told ends no later run.
- **A comment changed** since it was last reported stays open, and the next Send reports it. Writing in an answered comment opens it again the same way.
- **Its author answers back** in the field of its panel, then named **Reply**, right under what was said. It takes a meaning as any text does, Later and Code staying texts of the comment rather than replies. The reply opens the comment again and waits for the next Send. They can change it until an answer covers it. A report ends the words of a comment with the reply not answered yet, as `Asked now`, and tells a draft.
- **What was said stays with the comment** until it is deleted: its panel and the reports tell each answer that held a note and each reply, in order, and when its author changed the comment after one. The list tells the last thing said, `You` opening what its author said. `State:` opens the answer that stands; a shortened report keeps the last entry of each side.

## Remarking on Protomatic itself

**On Protomatic**, under "⋯" in the bar, picking included, opens a panel for one text about the tool rather than the design. It saves as it is written and offers the earlier ones to read again and amend, until they are done. No comment, count, `Send` or check includes it.

```sh
pnpm protomatic remarks design/comments
pnpm protomatic answer design/comments/tool mfx1c2-k3j9qa --state done
```

- **`protomatic wait`** ends with one line telling how many are open, when any is; a remark alone never ends it.
- **`protomatic remarks`** prints them for whoever maintains Protomatic, each with its page, window, the build of the layer and what the layer showed just before.
- **`protomatic answer`**, on the `tool` folder, tells those forwarded as done, no longer printed nor counted. One changed since it was printed stays open.
- **A server that does not take remarks** leaves them in the page, the panel, the handle and the bar telling so.

## Keeping data private

Commenting keeps the page's `sessionStorage` and `localStorage`, to reach its step again. Name the keys that must not be kept, such as those signing a customer in:

```ts
protomatic({
  folder: "design/comments",
  privateStorage: ["customer-token", "shop.auth.*"],
});
```

Each is an exact key, or a beginning ending in `*`, for both storages. They never leave the page: `wait`, `comments`, `check` and `step` name those a step was kept without, never their values. A page loading the script from elsewhere than the plugin names them itself, as `data-private-storage='["customer-token"]'`. What was kept before a key was named stays, until its comment is removed or the folder `states` of `sources.json` is deleted.

Name also what your pages show of a person, before tracking comments left on a signed-in page:

```ts
protomatic({
  folder: "design/comments",
  privateElements: ["title", "[data-customer]", ".order-address"],
  privateParameters: ["key", "customer[*"],
});
```

- **`privateElements`** are selectors. The text of an element one selects, and of all it holds, is never read, nor are the values of its attributes, the text of its parents and the headings included. `title` is the page's title.
- **`privateParameters`** are the parameters taken out of every address, in its query or its fragment, each exact or a beginning ending in `*`.
- **A report** names what each comment was left without, never its value. A page loading the script itself uses `data-private-elements` and `data-private-parameters`.
- **What stays**: the path of an address, ids, classes and inline styles, the errors of the page a check reports, what its author writes, and what `window.protomatic` adds. A name repeated in an element you do not select stays too.
- **What was saved before** something was named stays: remove those comments.

## Tracking the comments

Git may track the folder. The server writes a `.gitignore` there leaving out `sources.json`, `sent.json`, `reported.json`, `passed-on.json` and `removed.json`, the state of one machine, unless one exists. A saved comment tells files from Vite's root, or from the home folder as `~`, never by their path on the machine.

## Declaring the scales

A page holds only the values it uses, so the plugin takes those the project allows:

```ts
protomatic({
  folder: "design/comments",
  scales: [
    {
      written: ["text-*"],
      steps: {
        sm: "14px",
        base: "16px",
        lg: "20px",
      },
    },
    {
      written: ["var(--space-*)"],
      steps: { small: "8px", large: "24px" },
    },
  ],
});
```

`written` is how the code writes a step, `*` standing for its name. Steps sharing a unit are ordered by size, others as declared: pass a `Map` when their names are numbers.

## Checking an edit

```sh
pnpm protomatic check design/comments
```

Run after an edit, it tells within seconds, whether a page is open or not, and without a screenshot:

- **Errors** the edits left, from the build or thrown in a page, with file and line. Any makes the command fail; one met on several steps is told once.
- **Each element of a comment reported and not done yet**, on the step it was left on: how its text, box and computed styles changed since, or `nothing changed`. Styles that came or went with focus or hover are named apart, not counted as changes; an edit to a rule for such a state is told under its selector, whether the state holds or not. The size and place of what it holds are told when its own size and styles did not change; of its parts, the first 40 are compared, the result saying how many were not.
- **What else** moved, began to overflow, came or went, in the pages the author has open.

Two kinds of page are measured:

| Page                         | Answers for                                  | Compared with                                                                                                                      |
| ---------------------------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Each one the author has open | The elements it shows, each told on one page | What the open pages showed when `protomatic wait` first printed the comment as it is now written, otherwise what the comment saved |
| Each step left               | The comments left on it                      | What an open page showed then at the same address and width, otherwise what the comment saved                                      |

- Every open page answers in its author's session, one behind a password included. Nothing that signs them in leaves their browser.
- A page the edit left stale is reloaded first, and measured once back: one whose reload the server announced but holds back over 2.5 s, or one open since an edit Vite does not follow, such as a server's template. Any other file saved in the project counts, a note included, but one in a folder starting with a dot. What is being written in the layer is kept, not what the page itself forgets on a reload. One still there 5 s after it was to reload, or that left for it and is not back within 10 s, is left out, the result saying so, and its comments are measured on their steps opened again.
- `pnpm protomatic reload design/comments` reloads every open page alone, and fails when one is not back in time.
- A step left is opened out of sight, in a browser ended with the command, as `protomatic step` restores it. It saves no comment and marks none.
- A comment saves only the text and box of its element: against it, styles are told as they `now` are, those of the edited lines first.
- A step reopening on another page is told so, with that page's address and title. Of its elements, only those found there for certain are measured.
- A step opened at its own address where no commented element is recognised for certain is told as maybe not its page, a password being perhaps asked there: no element is told as missing from it. For a comment on the whole page, the title it had is looked for instead.
- A comment whose state was not kept is measured at its address alone, and the result says so. An element that shows only after some answers is then told as not showing.

A server restarted since the Send still measures, without the edits made before it started. One restarted at another address, as on the network for a phone, is found once a page of it is open. `check` and `reload` name what keeps them from a server: none running there, a network left since, or the sandbox of an agent's commands, to run them outside of.

A server over HTTPS is asked with every certificate the machine trusts, one of `mkcert` included, from Node 24.5. One still refused is told as such, with what to do.

## Calling the bar

At rest, the layer shows a handle, a small round button, and the marks of the comments. A click on it opens the bar beside it, and dragging it moves it where it hides nothing.

- **The bar** holds **Pick**, **Page**, which comments on the whole page, **Send** with how many comments wait for it, **Review** with how many wait for you, only while some do, the variant shown where the page declares some, and "⋯" for all else.
- **A menu** opens as the mouse reaches its entry. One that was clicked stays until a press outside or `Escape`.
- **The arrows** move in the bar and its menus, `Enter` presses, `Escape` closes one menu at a time.
- **An unreachable server**, or comments it did not save, turn the handle into a red "!"; its tooltip tells which.
- **What waits for you**, a question or a change to keep or drop, puts a dot on the handle; **Review** opens the list on it.
- **The list** groups the comments by whose turn it is: `For you`, `To send`, `Sent, not done`, then `Settled`, folded. Each bears the sign of its mark, and tells its page or variant when it is not the one shown. × or a press outside closes it.
- **A question an agent asked you** is counted under "⋯", as `1 question for you`, on whichever variant or page its comment is, and the list, opened from that count, holds it first, until you answer by replying in the comment or it is closed.
- **While you pinch the page**, the layer stands in the part of it you see.
- **On a phone**, the handle opens the bar without the keyboard. Its field, once tapped, turns it into a sheet right above the keyboard, the page dimmed; closing the keyboard or tapping the page gives the bar back, its text kept. The panel of a comment stays above the keyboard too, its log alone scrolling. Where the last answer would not fit, the meanings fold as you type into the one chosen, which opens them again.
- **Hide the handle**, under "⋯", leaves nothing of it in view at rest, a variant's place and questions waiting included: `Alt+Space` opens the bar. It still shows while you pick, and when comments are not saved. The choice holds for every page and window of the site in this browser, until **Show the handle**, in the same menu. It is not offered where touch is the only pointer.
- **Turn off**, under "⋯", hides the whole layer until `Alt+Space` or a reload, and shows the page's own controls again.

## Picking an element

| Input                           | Does                                                                                                                                                                                                                      |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Alt+Space`                     | Opens the bar, Pick under the pointer, or closes it                                                                                                                                                                       |
| `Cmd+Enter` or `Ctrl+Enter`     | From the field of the bar, starts picking what its text is on                                                                                                                                                             |
| `Alt+C`, or **Pick** in the bar | Starts picking; `Alt+C` again, or a click on the handle, leaves it                                                                                                                                                        |
| Pointer                         | Selects the element under it, disabled buttons and shadow roots included                                                                                                                                                  |
| `↑` `↓`                         | Selects the element around it, or goes back in                                                                                                                                                                            |
| `←` `→`                         | Selects its neighbour                                                                                                                                                                                                     |
| Wheel                           | Scrolls what is under the pointer, as without the layer                                                                                                                                                                   |
| `Alt` and the wheel             | Rolled up, selects the element around; down, goes back in                                                                                                                                                                 |
| Click, or `Enter`               | Picks the selected element; the page does not react                                                                                                                                                                       |
| Touch                           | A tap selects; a second one on that element, or **Pick**, picks it. Beside the handle, or in its place on a phone, **+** selects the element inside, **−** the one around, `←` and `→` a neighbour, and **Cancel** leaves |
| `Escape`                        | Leaves                                                                                                                                                                                                                    |

A dashed frame surrounds the neighbours `←` and `→` reach, each outlined faintly: on a phone for each element selected, with a mouse once an arrow moved the selection, until the pointer selects again. A button of touch leading nowhere is disabled.

With `Alt`, a notch of the wheel is one element, and so is a whole swipe on a trackpad. What the wheel or the arrows select holds until the pointer reaches another element, moved there or brought under it by a scroll.

A picked element opens a menu of **Comment**, **Good** and **Bad**, Comment under the pointer. Picked again, it opens the same menu, acting on its comment, until an agent answers that it is done or passed on: picking then starts a new one. One awaiting its author opens instead, to reply, a text written first being the reply. The mark of a comment opens the comment itself.

On a phone, picking opens the panel of the comment at once, in place of the menu, on a new text with every meaning under it, as [Writing a comment](#writing-a-comment) tells.

An element is found again after a redraw by its position, its text and the text around it. When only its position tells it from others alike, it counts as gone. What was left on an element that is gone, or hidden, stays saved: the count under "⋯" gives it as `not showing`, and its entry in the list tells so. The marks and the counts concern the comments not done; the list holds the done ones last, under `Settled`, each reopened by writing in it.

## Writing before picking

The bar holds a text field, focused as it opens, unless by touch. Type what you think, then press `Cmd+Enter`, `Ctrl+Enter` or **Pick**, and pick the element: **Confident**, **Unsure**, **Later**, **Code**, the kinds of text of your own, **Good** and **Bad** show there, and `Enter` leaves it as Confident. Good and Bad open their subjects and points as on any element, and the one chosen holds the text; by touch, a first tap opens them and a second one chooses. Its first words show beside the name of the element while you pick, and a ✓ before them once it is placed. **Page** puts the text on the whole page instead, as Confident. With nothing typed, `Enter` and the arrows act on the bar.

- **On a phone**, the panel opens in place of that choice, the text in its field as Confident until another meaning is chosen, and the keyboard closed.
- **Leaving the choice** keeps the text as Confident. Leaving before it, or closing the bar, keeps it in the field, across a reload too.
- **`Alt+C`** picks without the text, which stays in the field.
- **A menu of the page** closing by script when it loses the focus stays open meanwhile; one shown by CSS alone, as by `:focus-within`, closes.

## Commenting on the whole page

**Page**, in the bar, opens the panel of a comment for the page itself, or its open comment when it has one. Such a comment has no mark and never counts as `not showing`. The list, the reports and the checks name it `The whole page`; a check opens the step it was left on and tells its errors, measuring no element for it.

## Leaving a reaction

Press **Good** or **Bad**, or go on to a subject, then a precise point, as deep as names exist: `Bad` → `Spacing` → `Too close` → `Top`. The menu stays open, for several reactions on one element.

- **Each press saves** the reaction at its level; a more precise one, pressed after it in the same menu, replaces it.
- **The pencil**, at the right of each choice, leaves the reaction and opens a text of its own. `Tab` reaches it by keys.
- **To take one back**, open the comment, press it, then **Remove**.

- **Other…**, last in each menu of Good and Bad, and among the meanings of the panel, takes a name of your own, `Enter` keeping it: a subject, a point, one more precise still, or a kind of text beside Confident, Unsure, Later and Code. Once on a comment, it is offered again on every page of the project.

The names offered before any of your own are one declaration, `defaultPoints` in `contract/notes/constants.ts`.

## Writing a comment

**Comment** opens the panel: a log of all that was said of the element, answers included, over one field for the next text. What the text means is chosen under the field, a level at a time, and told before its words in the log:

- **Confident**, unless another is chosen, **Unsure** and **Later**, what is not to be forgotten, go by how sure you are, praise included.
- **Good** and **Bad** open their subjects, then their points, as in the menu, `‹` leading back. Any level is a meaning, with or without a text.
- **Code** is what must change in the code of the product rather than in its looks: its data, content, behavior or tooling. It waits for the round to end, waking no agent by itself.

Press a text in the log to change it: it goes back to the field, what stood there being kept first, and keeps its place. **Remove** takes it out. A reply is fixed once answered.

`Alt+C` starts nothing while the focus is in a text field, of the page too, where it types what the keyboard has there; `Alt+Space` works there as well.

## Saving and sending

The panel saves as you type; `Escape` or the button at its foot, **Close** while nothing is written, then **Save**, or **Reply** once answered, closes it, and closing it empty removes it. Beside it once something is written, **Add another** saves that and begins the next comment on the same element, the panel staying open. The bin, **Delete**, asks once more, telling when answers go too and when a proof stays in the code. On a phone, a comment holding something opens with the keyboard closed.

- **What the server has not confirmed** stays in the page's `localStorage` and is saved again when the page loads, gains focus or sends.
- **An open panel** opens again after a reload, at the same place, its author in the same text and at the same caret, even with nothing written yet.
- **`Send`** closes the open panel and saves everything first, and refuses when that fails. The bar then says when it was sent and how many open comments are saved, or what failed, until a press outside. It counts the comments written or changed since the last Send, and is disabled when none is. A server silent for 10 seconds counts as failing.

## Working in several windows

The open pages of one development server act as one, each with its own bar, whichever has the focus: put a document or a variant in each window, and call the bar where you look. They must share an address, up to its port, and a browser profile.

- **Opening the bar** in one page closes the one left open in another. **Page**, the variants and "⋯" act on the page they are pressed in.
- **Picking** starts in every page, with the text written before it, and ends in every page once you pick or leave in one. It closes the panel open in each, as on one page.
- **`Send`**, pressed in any page, first saves what every other one holds, an open comment included, which closes. When one cannot save, nothing is sent and the bar names it.
- **A page that stopped answering** is named too, after about 3 seconds, and nothing is sent. Pressing `Send` again sends without it, until it answers again. One only slow to save is waited for.
- **A comment saved** in one page shows in the others at once.
- **Opening a comment** in one page closes it where another has it open, and goes on with its last words, saved or not. A different comment open there stays as it is.
- **An older copy** of a comment, left in a page or in the browser, never replaces a newer one, nor brings back a deleted comment. Two versions are never merged: the newest is kept whole.

## Declaring personas, variants and actions

Set `window.protomatic` in the pages, in development only: a build drops the branch. Protomatic draws what it declares, and the page only applies what its author chose.

```ts
import type { ProjectDeclaration } from "@auaust/protomatic";

if (import.meta.env.DEV) {
  Object.assign(window, {
    protomatic: {
      personas: [
        {
          name: "Vera",
          story: "Buys tea for her mother, on a slow phone.",
        },
        {
          name: "Omar",
          story: "Knows the shop, and orders the same each month.",
        },
      ],
      applyPersona(persona, cause) {
        if (cause !== "load") {
          clearAnswers();
        }

        playAs(persona.name);
      },
      variants: [
        {
          name: "A",
          principle: "One question at a time",
        },
        {
          name: "B",
          principle: "All questions at once",
        },
      ],
      applyVariant: (variant) => drawLayout(variant.name),
      actions: [
        {
          label: "Fill the cart",
          run: fillCart,
        },
        {
          label: "Next step",
          isPrimary: true,
          run: goOn,
        },
      ],
    } satisfies ProjectDeclaration,
  });
}
```

Every key is optional, and what is not declared shows nowhere.

- **Personas** are switched under "⋯", and a card, which its author can move, close and show again, tells the story of the one played, with **Restart**. On a phone, the first press or scroll on the page, while picking too, closes the card, so that the page is seen whole; Restart and the story are then under "⋯", with the persona, and choosing one shows the card again. `applyPersona` is told the persona and the cause: `load`, once the page has declared them, `choice` when its author chose another, `restart` when they start over. The first one is played until another is chosen; a reload keeps the choice, each tab its own.
- **Variants** are switched from the bar, which names the one shown, its menu telling the principle of each; the handle tells its place. `Alt+1` to `Alt+9` show one by its place, `Alt+0` the one shown before, and `Alt` with the right or left arrow the next or previous one, going round, with the bar closed too, but not while picking nor in a text field, where they type or move the caret; an empty one leaves the arrows. Each is a link, opened in a new tab as any.
- **Draw a variant without loading the page.** Its scroll, and what is being written, then hold from one to the other, which is what makes two comparable. `applyVariant` is told the one shown as the page loads and at each change. The address names it as `protomatic-variant=B`, so that each opens, reloads and is shared alone.
- **A variant is kept or dropped as a whole** by **Keep** and **Drop**, last in the menu of the variants, for the one shown; the pencil adds texts to it. Pressed again, it is taken back, its texts then staying on the whole page. It is a comment as the rest, saved with its `verdict` and waiting for **Send**, and the menu tells it beside each variant. Several may be kept, and a part to keep is told by a comment on that part.
- **Actions** run from "⋯", or from the bar itself with `isPrimary`.
- **A comment** saves the persona and the variant it was left on, which the reports tell.
- **It shows on that variant alone**, one on the whole page included: the marks, the counts and **Page** follow the variant shown, [questions to you](#calling-the-bar) aside. The list tells the variant of the others, and opening one shows its variant first. One left before any variant was declared shows on each.
- **Once its variant is no longer declared**, others being so, a comment stays in the list, which tells so and opens its answer. A page declaring no variant shows them all, as the last one left becomes the page.
- **`applyVariant` may answer a promise**, resolved once the variant is drawn: a comment opened from the list then opens on it.
- **Without the layer**, as in the browser of `protomatic step`, `protomatic check`, and `protomatic browser` without `--try` or `--layer`, nothing is told and `applyVariant` is never called. The page itself then draws the variant its address names, and restores the persona from what it keeps in its own storage:

  ```ts
  drawLayout(
    new URLSearchParams(location.search).get("protomatic-variant") ?? "A",
  );
  ```

- **Names** tell the entries of a list apart: give each its own.

### Drawing several variants at once

A page drawing several, such as an overview, names in each container the variant it holds, whether or not it declares `variants`:

```html
<section data-protomatic-variant="B">…</section>
```

A comment left in it is saved with that variant, over the one the page shows, and stands there whichever the page shows.

## Moving what hides the page

The handle is dragged itself, the list and the panel by their title. The handle and the list stay where they were put, across pages and reloads; the panel opens beside its element each time.

A page's own panel, such as a table of its prices, moves the same way once marked, under a name its place is kept by:

```html
<aside data-protomatic-movable="prices">
  <h2 data-protomatic-grip>Prices</h2>
  …
</aside>
```

It is dragged by the element marked `data-protomatic-grip`, or without one from anywhere on it, its text then no longer selectable.

## Controls of the page's own

A page marks a button it draws for its author alone, such as one filling the cart, and the bar offers it, under "⋯", in place of the page:

```html
<button data-protomatic-control>Fill the cart</button>
```

Pressing it in the bar clicks the page's. The bar follows what the page does to it, one the page hides being left out. A page without the layer shows its buttons as if unmarked. Only a `<button>` is offered.

## What is saved

An agent reads the folder without this package.

| File             | Holds                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `comments.json`  | `sessions`, `visits` and `comments`, three lists: a comment's `visit` is a visit's `id`, and a visit's `session` is a session's `id`. A comment's `replies` are entries, as what it says is                                                                                                                                                                                                                                                                                                                                                     |
| `sent.json`      | `at`, when the author last pressed Send, the `address` they were on, private parameters left out, and `comments`, when each had last `changed` then, by its id. An agent waits for it, then deletes it                                                                                                                                                                                                                                                                                                                                          |
| `sources.json`   | Where the files of the pages were at the last Send: the `server`, `root`, `base`, `folders`, `states`, the files `loaded`, the `scales` and the `privacy`                                                                                                                                                                                                                                                                                                                                                                                       |
| `reported.json`  | What `protomatic wait` printed last: `at`, when each comment had `changed`, and which were kept or dropped. The command leaves `sent.json` in place                                                                                                                                                                                                                                                                                                                                                                                             |
| `passed-on.json` | What `protomatic wait --passed-on` printed: when each comment had last `changed`, by its id                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `removed.json`   | When each comment deleted was, by its id, so that an older copy left in a browser never brings it back                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `answers.json`   | `comments`: the last answer to each comment, by its id: its `state`, its `note`, when it was given, `at`, and when the comment had last `changed`. One whose `changed` differs is open again. `edit` tells what an agent did, `whole` or a `proof`, missing where it did nothing. `isForCode` is true where only text for the code is left, missing otherwise. `earlier` holds those it replaced that had a note or an `edit`, in the same form, missing where there is none. Comments an earlier version marked in `handled.json` read as done |

`tool/` holds the remarks on Protomatic, in files of the same form. A remark is a comment with one `text`, and `layer`, what the layer was built from and showed just before, in place of what concerns an element.

Each comment holds all that was left on one element, its reactions included:

| Key                  | Holds                                                                                                                          |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `entries`            | What its author says, in order, each `{ tag, text, changed }`                                                                  |
| `replies`            | What they said back once answered, in the same form                                                                            |
| `draft`              | `true` until its author closes it: it may stop short                                                                           |
| `page`               | The path of the page it was left on                                                                                            |
| `element`            | `name`, `tag`, `path`, nearest `customElement`, `heading` before it, its `text`, and the text `around` it                      |
| `source`             | What tells where it is written: `box`, `style`, `id`, `classes`, `texts`, `rules`, its `parent`, and the style sheets `unread` |
| `written`, `changed` | When it was first written, and last changed                                                                                    |

In an entry, `tag` is what its author means by it, from the widest: `["Comment", "Unsure"]`, or the words they pressed, as deep as they went; several entries may share one. `text` is empty on a reaction left without a word, and `changed` is when its words or meaning last did. A reply to a remark has an empty `tag`.

```json
{
  "tag": ["Bad", "Spacing", "Too close"],
  "text": "",
  "changed": "2026-12-01T10:00:00.000Z"
}
```

Comments an earlier version saved hold `confident`, `unsure`, `remember`, `code`, `kinds` and `reactions` in place of `entries`, and replies without a `tag`: both forms are read, one file maybe holding both, and a comment takes the new one once its author changes it. Comments saved before `source` existed lack it; `source` is `null` when the page failed to read it.

Beside them, each fact sits where it can change, read when the element is picked:

| Kept once per | Facts                                                                                                                                                                                                                                                                  |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Session       | `browser`, and the `density` of the screen                                                                                                                                                                                                                             |
| Visit         | `address`, `title`, `language`, and `code`: the `commit`, and whether files `changed` since, `null` outside a git repository                                                                                                                                           |
| Comment       | `window` and `scroll` in pixels, `colorScheme`, the `dialog` or popover open, the names of the `persona` and `variant`, `null` where none is declared, and the `verdict` on that variant, its `choice` and the names it was given `among`, `null` on any other comment |

A new session or visit opens when one of its facts differs.

## Adding a project's own facts

`session`, `visit` and `comment`, in the [declaration of the project](#declaring-personas-variants-and-actions), each add facts to the entry of that name:

```ts
window.protomatic = {
  session: () => ({ customer: "returning" }),
  visit: () => ({ template: "product" }),
  comment: async () => ({ step: 2, cart: await readCart() }),
};
```

Each function is optional, and its answer is saved under `facts` in the entry it names. One that fails, or takes over 3 seconds, is logged in the console and saved as `null`; the comment is kept.

## Saving to another server

| Request                | Does                                                                                                                                                                                                                                                                                                                                |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET comments`         | Answers what `comments.json` holds, and four keys more, [below](#what-the-page-reads-beside-the-comments), a missing one being read as empty                                                                                                                                                                                        |
| `POST comments`        | Saves `{ comment, visit, session }`, replacing those with the same `id`                                                                                                                                                                                                                                                             |
| `DELETE comments/<id>` | Removes a comment, and the visits and sessions no comment needs any more. The body, `{ changed }`, dates the deletion: a comment changed since then is kept, and a version older than it, sent late by another page, is not saved again. A server ignoring it deletes what another page just wrote, or brings back what was deleted |
| `POST states/<id>`     | Keeps `{ session, local, loaded, leftOut }`, what the page of a comment had in its storages, the paths it had loaded and the private keys left out, out of the comments                                                                                                                                                             |
| `… tool/comments`      | The same three requests, for the remarks on Protomatic, kept apart                                                                                                                                                                                                                                                                  |
| `POST send`            | Tells the agent the author is done; its body, `{ address }`, is the page they were on                                                                                                                                                                                                                                               |
| `GET version`          | Answers `{ commit, changed }`, the version of the code, or `null` outside a git repository                                                                                                                                                                                                                                          |
| `GET stream`           | Stays open as server-sent events, one named `answered`, with any data, at each answer given; the page then asks `GET comments` again, as it does each time the stream opens. Without it, a page reads the answers as it loads, gains focus or starts picking                                                                        |

### What the page reads beside the comments

| Key       | Holds                                                                               | Without it                                                                |
| --------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `answers` | The `comments` of `answers.json`                                                    | No comment shows as answered                                              |
| `sent`    | Those of `sent.json`: when each comment of the last Send had last changed           | Each comment not answered yet still counts as left to send after a Send   |
| `told`    | The `choices` of `reported.json`: the comments the last report told kept or dropped | A Keep or Drop taken back after a report no longer counts as left to send |
| `tags`    | The names given in the comments sent so far, the most used first                    | Only the names in the comments there are offered again                    |

## Tests

`pnpm build` runs the layer in Chrome. Set `CHROME_PATH` when it is not in its usual place.
