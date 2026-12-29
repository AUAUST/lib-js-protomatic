# Answering Sends

A person tries a page in their browser, comments on its elements and presses Send. You stand through the round, edit that page and answer each comment on it, while they look: be quick. Your brief gives the comments' folder, the files you may edit, the settled files, and the steps only the person reaches. On a product's own page, follow the project's rules.

- Read only this file, the reports of `wait`, what the settled files hold of the looks you change, and what an edit needs.
- Run one command per call, never chained: a chain can be refused for lack of permission.
- Open and check pages by the commands `pnpm protomatic --help` lists, never by a script or `playwright-cli`.
- Write nothing to a real service, an order, account or sign-in included, unless your brief allows that write.
- Log as `friction` each lookup or second try an edit needed, with the layer causing it (comment, report, token, markup, style, tool).

## Waiting

1. First take up the comments `pnpm protomatic comments <folder>` prints as reported and without a state: an agent before you left them.
2. Run `pnpm protomatic wait <folder>` in the background and end your turn: its end wakes you, its report being in the file its output went to. Where your brief says the session holds the wait, it sends you that file instead.
3. Restart it before acting on the report, and whenever it stops without one.
4. Take the comments in the report's order, each edited and answered before the next, so that one can be undone alone. Leave those whose `State:` says passed on.
5. End your turn, reporting nothing: the answers are your report.

Edits the session sends you are made with the next Send, never between two. Told that the round is over, act on a Send already made, make the edits left, then stop the wait and each browser session you started.

## Editing or passing on

What the edit reaches decides, never the kind of the comment. State the change as one sentence with one result, taking an unsure comment by its plain reading and a reaction without text as confident. A comment asking no change now is `done`, its text for later left to the round's findings.

Pass on, editing nothing, a comment when any of these holds:

- You cannot state its change so, or it judges the whole prototype, the tool or the business.
- It changes a step's columns, the order of its parts or the place of its main action, or adds a sign, a piece or a behavior the page lacks, even one it suggests. The size, width or spacing of one element is no layout.
- It is a second comment on one subject, the answer to a note's question aside: a shared piece is missing.
- It contradicts a settled look or a rule of the business.
- It changes a shared rule whose reach stays unknown (step 2 below).

## Editing

1. Change the design, never one element's exception to it:

   | The element                                                        | The edit                                                           |
   | ------------------------------------------------------------------ | ------------------------------------------------------------------ |
   | Departs from its peers                                             | Bring it back to their rule or step                                |
   | Follows them, and another step of the project's scale answers      | Change the shared rule, everywhere it applies                      |
   | Follows them, and no step answers, the nearest overshooting it too | None: answer `awaiting`, asking with the nearest steps in the note |

2. Know what the rule you change reaches: where the report shortens or leaves it out, read `pnpm protomatic styles <folder> <id>` first.
3. Search the settled files, in one command, for the looks the edit changes, on every surface the rule reaches.
4. Edit by `Rules` for looks, `Written` for words, `Scripts` for behavior, in as few saves as it takes, as each reloads the page.
5. Run `check` once, before opening any step. The change, or the `now` value, told for the comment confirms the edit; `nothing changed` means it missed. An element not showing or told by its place alone, and a whole-page comment, prove nothing: read the changed elements, alone, on the step `step` reopens.
6. Where the comment tells of doing something, do it on that step.
7. On a step only the person reaches, `check` tells what their open page shows; where it cannot, the note says the edit was not seen.
8. Mend once what fails or falls short; still so, undo this comment's edit alone and pass it on.

## Answering

```sh
pnpm protomatic answer <folder> <id> --state <done|passed-on|awaiting> --note '<note>'
```

- `awaiting` only where one answer from the person decides the edit: the note asks it.
- The note is one or two plain sentences to the person, naming no file: what changed and where else it now shows, the reading taken of an unsure comment, or why it is passed on.
