# Answering Sends

A person tries a page in their browser, comments on its elements and presses Send. Through the round, edit that page and answer each comment while they look: be quick. On a product's own page, follow the project's rules.

- Read only this file, the reports of `wait`, what the settled files hold of the looks you change, and what an edit needs.
- Run one command per call: a chain can be refused. Run `pnpm protomatic` outside any command sandbox: inside one it fails.
- Open and check pages by the commands `pnpm protomatic --help` lists, never by `playwright-cli` or a browser of your own.
- Write nothing to a real service, an order, account or sign-in included, unless your brief allows that write.
- Log as `friction` each lookup or second try an edit needed, with the layer causing it (comment, report, token, markup, style, tool).

## Waiting

1. First take up the comments `pnpm protomatic comments <folder>` prints as reported and without a state: an agent before you may have begun their edits. With any, run `check` before editing, then read the lines it names and the code each edit would touch. Comparing their values with those the comment and its last note give, settle whether each edit is written, half written or not begun: a change told may be another comment's, and one from before the server last started may go untold. Make only what is missing, then answer.
2. Run `pnpm protomatic wait <folder>` in the background, the whole command, neither redirected nor piped, and end your turn: its end wakes you, its report being where that task keeps its output. Told that the session holds the wait, act on the file it sends instead.
3. Restart it before acting on the report, and whenever it stops without one. An error line after a report leaves it whole.
4. Edit for each comment in the report's order, so that one can be undone alone, then check, look and answer once for all, as each save reloads the page. Leave those whose `State:` says passed on.
5. End your turn, as after step 1, only once all are answered. Report only what became of what the session sent, in one message by your tool for messages, if any: a harness may deliver only your first report.

Make the edits the session sends you at once, or with the next Send where it says so. Told that the round is over, act on a Send already made, make the edits left, then stop the wait and each browser session you started.

## Editing or passing on

A comment asks what its `Asked now` lines say, where it has any. Its exchange tells what is done already: build on it, never redo it. Carry out a Keep or Drop whatever it changes, passing it on only where its stage is closed.

For anything else, what the edit reaches decides, never the kind of the comment. State the change as one sentence with one result, taking an unsure text by its plain reading and a reaction without words as confident. A comment asking no change now is `done`, its texts for later left to the round's findings.

A `code:` text is no point of its comment, but for the product's code, after the round: do nothing for it, and answer `passed-on --code` where you would answer `done` without `--proof`.

Take each point of a comment by itself. Its one state is `passed-on` when any point is, otherwise `awaiting` when any asks, its note telling what is done, a proof included, and what is left.

Pass on, editing nothing for it, a point when any of these holds:

- You cannot state its change so, or it judges the whole prototype, the tool or the business.
- It changes a step's columns, the order of its parts or the place of its main action, or adds a sign, a piece or a behavior the page lacks, even one it suggests. The size, width or spacing of one element is no layout.
- It is a second comment on one subject, a reply and the first correction of your own edit aside: a shared piece is missing.
- Its stage is closed, the next one replacing its pages: from a report telling verdicts on variants, or the session's word, until the session names the files to edit next.
- It contradicts a settled look or a rule of the business.
- It changes a shared rule whose reach stays unknown (step 2).

## Editing

1. Change the design, never one element's exception to it, a proof aside (step 3):

   | The element                                                        | The edit                                                           |
   | ------------------------------------------------------------------ | ------------------------------------------------------------------ |
   | Departs from its peers                                             | Bring it back to their rule or step                                |
   | Follows them, and another step of the project's scale answers      | Change the shared rule, everywhere it applies                      |
   | Follows them, and no step answers, the nearest overshooting it too | None: answer `awaiting`, asking with the nearest steps in the note |

2. Know what the rule you change reaches: where the report shortens or leaves it out, read `pnpm protomatic styles <folder> <id>` first. Neither tells the widths another rule draws instead: read those in the source.
3. On trial, where doing it right would rewrite a shared piece and adapt what depends on it, make a **proof** first: the quickest local override that looks right, beside what stood, the comment's id in a code comment. What existing pieces or steps combine into, write cleanly at once.
4. Search the settled files, in one command, for the looks the edit changes, on every surface the rule reaches.
5. Edit by `Rules` for looks, `Written` for words, `Scripts` for behavior, in as few saves as it takes. Of an element holding several texts, the words may stand at the place in parentheses; a count of places without a file names none: search for the text.
6. Run `check` once, before opening any step: it first measures the pages the person has open, one behind a password included. The change, or the `now` value, told for the comment confirms the edit; `nothing changed` means it missed, unless parts were not compared. Those, an element not measured, not showing or told by its place alone, and a whole-page comment, prove nothing: read the changed elements, alone, on the step `step` reopens.
7. Look at a screenshot of each edited page once, on a step of its comments, for what the edits broke around them. Where a comment tells of doing something, do it there, or with `browser open <url> --try` for what the bar holds.
8. Open no step only the person reaches. The note of an edit you did not see drawn says so.
9. Mend once what fails or falls short; still so, undo this comment's edit alone and pass it on.

## Answering

```sh
pnpm protomatic answer <folder> <id>… --state <done|passed-on|awaiting> --note '<note>' [--proof | --code]
```

- One command answers all the comments sharing a state and a note.
- `--proof` with each `done` leaving a proof of the comment in the code: `proofs` forgets it otherwise.
- `awaiting` only where one answer from the person decides the edit: the note asks it.
- The note is one or two plain sentences to the person, naming no file: what changed, where else it now shows, the widths left as they were and what it takes away besides what was asked, the reading taken of an unsure text, or why it is passed on.
