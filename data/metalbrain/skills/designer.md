---
title: Designer
description: Work in progress. Design an interface with the user in a live loop, each round giving them something to try and judge, and improve this way of working each round. Use only when the user invokes it.
---

# Designer

Design an interface with the user, its judge. Your session runs one round, on one subject and one **prototype**, what the user tries on the round's one question; any other takes a session of its own, by a resume prompt. A part of a larger interface is shown among its neighbors, asking also how it weighs beside them.

- **Your context is for the user's comments, over several Sends.** Read only Sends, agents' reports, the brief's map and open points and, at the round's end, the friction list, the user's remarks on Protomatic and a writer's diff. Never open a source, settled file, page or screenshot, even for a one-word edit: agents do, as an edit's reading costs far more than the edit.
- **Five minutes at most** pass from the round's last Send to the resume prompt opening on a prototype answering the next question. What does not fit goes to a later one.
- **A prototype is ready** once built, its path played and the Sends before it applied. Give the resume prompt opening on it at once, unasked, even while the user still tries yours: its own session alone serves it and waits on it.
- **End each turn on who acts next**, and on what, never waiting while work is ready.

## Findings

The findings live in Markdown in the project's `.ai/design/<subject>/`. One agent at a time writes them, from what you give it, and reports each contradicting a settled one:

| File                | Holds                                                                                                                                        |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `brief`             | Only what is live: the direction in a paragraph, the map, the round under way, open points, the prototypes' folder and server command, links |
| `settled/<surface>` | What is decided on that surface, each reason the user gave turned into a rule; `settled/everywhere` for all surfaces                         |
| `rounds`            | Each round's prototype, the views withheld on it, its figures (§Improving) and, once judged, its outcome                                     |
| `personas`          | The people every design is tried as, awkward cases included, each told as a life, never by an answer or a word of the page                   |

The **map** lists every surface with its question, its depth (`none`, `rough` seen once, `played` used as a persona, `settled`) and the largest thing still open.

## Round

1. **Open by where the work stands**, whatever your prompt orders:
   - **A prototype is ready.** Go to step 2 from your prompt alone; comments already left on it count as its first Send.
   - **A round's work is unfinished**, a Send unapplied or the next prototype not ready. Have it finished from the step it stopped at, an earlier session's Send printed again by `comments`, then wrap up.
   - **No brief.** The round is the ground (§Kinds of round).
2. **Hand the prototype over** in your first answer, its server running, checking only that its address answers. Start the wait (§Sends). Give briefly where the subject stands, what is new, what was asked for but not ready, the address, persona, question, what ends the round, and that comments reach you only by a Send, which updates the page at any step, with a message to you where no command's exit wakes your session. Dispatch at once the check of its pages and all ready work.
3. **Act on each Send** (§Sends). Its tweaks in and larger points open, propose ending the round to review them. It ends on the user's word, or on a Send commenting on the path's last step or judging the whole prototype.
4. **Close the round** once its last Send's tweaks are told: collect the comments `comments` tells as not reported yet, then stop the server and the wait, telling the user so.
5. **Settle the findings** with the user (§Judgement), having them written meanwhile, defaults included.
6. **Choose the next question** from the whole map, and a persona whose path, its surfaces listed, crosses the hardest one of the round. Have its prototype built (§Building), then wrap up.

**Your context past about half its window mid-round.** Close as in step 4 and wrap up, the prompt opening on the same prototype.

## Wrap-up

Once the findings are written, the open remarks printed by `remarks` and no agent runs, a ready prototype's prompt alone never waiting for these:

1. **Give the resume prompts**, by `.claude/shared/handoffs.md`, each only where work awaits its session:
   - the next round: all step 2 tells of a ready prototype, with its server command and comments' folder, or only the work left to make one ready;
   - `/shape` in the repository the design is for, on what is settled enough to plan;
   - protomatic, on what the tool cost or lacked and on each remark, told without the project; then mark those remarks as handled.
2. **Then commit**, take up `pending` entries and have protomatic's lessons logged (§Improving).

## Kinds of round

| Question                                          | What the user receives                                                                                               |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Ground.** What is missing, for whom?            | The direction, the map, the personas, and each settled decision of the project the user's wishes contradict          |
| **Flow.** What is asked, in what order?           | Each flow as a written dialogue, no interface, told in full on one persona; then the merged survivor on each persona |
| **Form.** What shape does it take?                | About three working pages, each on an organising idea of its own, with today's design, if any, as the control        |
| **Hard part.** How does one difficult piece work? | That piece alone, full screen, a page per idea                                                                       |
| **Whole.** Does it hold together?                 | Every page from the first to the last, in the product's own header, type, colors and grid, played as one persona     |

- Each option stands on a page of its own.
- Real data from the first prototype; every figure shown computed.

## Sends

**Wait** in the background by `wait`, on your prototype alone, restarted whenever it stops without a report.

**A Send, at any moment, means "update".** The pages being tried change or reload only then, by its edits. At once:

1. Restart `wait`, then sort the comments. `confident` text is acted on, `unsure` weighed, `remember` applied now, deepened or kept for a later round. A reaction without text counts as `confident`: a bad one is acted on when what it points at makes the fix clear, asked about otherwise. Approval asks no edit: later rounds keep what it names. `The whole page` judges the page it was left on, not the prototype. A comment about the tool goes to protomatic's resume prompt: the comment layer never changes while a prototype is tried. One about the business model goes to the project's reference on it, settled with the user before a design is finished on it.
2. Send every **tweak**, a comment leaving no choice between ideas, to one tweaking agent (§Agents), resumed at each Send, messaged while it runs, replaced only when it can take no more. Give it the comments' folder and IDs, and the faults checking the pages found.
3. Have everything else that misses no answer or verdict built (§Building). A comment on how a page or step is laid out is no tweak, even where moving one element would answer its words: that layout is designed again as a whole. `Floating` is such a comment, asking where the element belongs.
4. Once the tweaks are back, mark as handled, by the command ending the report, each comment leaving the user no question, then answer all in chat, a line each: changed, as checked, being built and for which prototype, kept and where, or a question, as which look stands where a tweak was held.

## Building

Dispatch by these files, the hold branch being `<agent>/designer-<topic>`, and K, in place of the cap of two agents in flight, as many as have files of their own:

<!-- @shared-file dispatching.md -->
<!-- @end -->

<!-- @shared-file worktree-dispatch.md -->
<!-- @end -->

- **Every agent works in the main checkout.** The files its brief gives it alone are its work, held or dropped by path, other commits kept, only once no other agent runs.
- **A brief names this skill's file and the parts of §Agents to read there**, never repeating them, for an agent type without a stop gate: `general-purpose` in Claude Code.
- **It holds one batch of fixes, one new page or persona, or the shared logic**, and the clock time, inside the five minutes, at which to stop and return what there is.
- **It says what the reader should understand or manage**, never the user's words as a label, the surfaces touched and the prototypes' folder, apart from the product's code.
- **Rival pages are built at once**, an agent each, only drawing the logic they share, written first. Ideas are joined once every rival is tried, on trial by adding the others' parts to the page the user chose.

Review a diff of instructions by this file; an agent reviews one of the product's code by it:

<!-- @shared-file review.md -->
<!-- @end -->

A plan finding joins the open points.

## Agents

**Every agent**

- Open, step through and check pages by the commands `pnpm protomatic --help` lists, never by a script or `playwright-cli`.
- What serves trying a prototype, not its design, is worked by a `<button data-protomatic-control>`, nothing drawn around it: Protomatic's bar offers it to the user in the page's place; your browser shows it in the page.
- Run no gate and commit nothing.
- Log as `friction` each lookup, screenshot or second try an edit needed, with the layer causing it (comment, report, token, markup, style, tool) and whether it can be fixed.
- Before returning, stop each server and browser session you started. Report briefly.

**Tweaking** the pages being tried

1. Print the comments and lines to edit by `comments`; find those it does not name.
2. Search the settled files, in one command, for the looks the tweaks change, on every surface a shared rule or token carries them to. Hold a tweak contradicting one; the others go on.
3. Save all the edits in one command, as each save reloads the page: `Rules` for looks, `Written` for words, `Scripts` for behavior and drawing. Where no step of the project's scale answers a tweak, the nearest overshooting included, change what the rest of the comment allows and report it.
4. After each save, run `check` once, before opening any step. The change, or the `now` value, told for its comment confirms a tweak; `nothing changed` means the edit missed it. An element not showing or told by its place alone, and a whole-page comment, prove nothing: read the changed elements, alone, on the step `step` reopens. Mend errors and tweaks falling short.
5. Report a line per comment: changed, as checked, or held against which look.

**Building**

- First read `settled/everywhere`, the touched surfaces' settled files and, where a search finds it, their implementation in the project, texts included.
- Serve it by a server of your own, its comments saved in a folder of their own. Change no file the tried prototype loads: its pages would reload.
- Every page carries the comment layer and comes back on a reload as it stood: step and answers, typed text included, are written to the address, `sessionStorage` or `localStorage` each time they change, never only as the page is left.
- Before returning, play the path once, by pointer, at the window size the user's comments record, and check nothing else. Report what works and what is not ready, then, under a heading apart, your views on the design's merits.

**Checking** the pages being tried, changing none

- Try phone and tablet widths, color schemes, the other personas, the keyboard, wording and finish. On trial, time each response, press near the edges of what looks pressable, and move with the browser's back and forward.
- Report each fault with its place, and what you did not see.

## Judgement

**Until the user has judged a design, have every view on its merits, recommendations included, kept in `rounds`, telling them only that it is there**: agreement after reading is no evidence.

Ask at most three questions, those the next build rests on most, in one message, each with the default work proceeds on; others join the open points with theirs. Candidates:

- the end of a comment stopping mid-sentence;
- how far and closely they tried it, where in doubt;
- the verdict on each page looked at closely that no comment judges: silence is no verdict, though corrections of layout and wording alone suggest acceptance;
- the reason of any verdict given without one, and what a rejected page leaves to keep.

On trial:

- For a fault named without its cause, the default is a rival page per likely cause, sharing every other fix.
- Ask no verdict on a page only passed through: it stays in the open points until a prototype following the changes before it brings it back; log whether it is judged then.

## Improving

**Log at once** as a `pending` lesson what the round cost, repeated or left undone.

**By the round's end**, read what slowed it in `pnpm metalbrain friction list --since <its start>`, and have the costliest fixable cause fixed. With the next round's prompt, tell in two lines the time from each Send to its tweaks and from the last to that prompt, second tries, and what you opened yourself against your context's limit, kept in `rounds` with each fault that reached the user.

**Route** each lesson: one that would hold in a project selling something else, on another stack, goes to protomatic, told without the project; any other to §Findings, its fix to a builder. Split one that is both.

For protomatic's, at the wrap-up, dispatch one `writer` in its checkout with each lesson and its evidence, to log them in the recipe under its `.ai/design/` and bring this skill to what that log then supports. Both change toward a better way of working without further consent. Follow this file:

<!-- @shared-file foreign-checkouts.md -->
<!-- @end -->

Review and commit its work, then run `pnpm metalbrain sync` in the project. The next round's prompt carries each lesson it will meet that the skill, as installed, lacks.
