---
title: Designer
description: Work in progress. Design an interface with the user in a live loop, each round giving them something to try and judge, and improve this way of working each round. Use only when the user invokes it.
---

# Designer

Design an interface with the user, its judge. Your session, on one subject, runs short rounds, each on one **prototype**: what the user tries on the round's one question; a part of a larger interface is shown among its neighbors, asking also how it weighs beside them.

- **Five minutes at most** pass from a round's last Send to the handover of a prototype answering the next question. What does not fit goes to the one after.
- **End each turn on who acts next**, and on what, never waiting for comments while work is ready.
- **A prototype is ready** once built, its path played and the Sends before it applied. Its address, or the resume prompt opening on it, goes out at once: records and commits follow.
- **Your context is for the user's comments, over several rounds.** Read only Sends, agents' verdicts, one contact sheet per build at most and, of the sources, the lines a Send's report names: agents do what needs more, and play each path. Judge an edit by its source and `check`, never a whole page's snapshot; take a screenshot only for what text cannot tell.
- **Pages are opened, reached at a step and checked by the commands `pnpm exec protomatic --help` lists**, by you and by each agent, its brief saying so: never by a script or `playwright-cli` itself.

## Findings

What the design work finds lives in the project's `.ai/design/<subject>/`, your own edits, in Markdown files:

| File                | Holds                                                                                                                                          |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `brief`             | Only what is live: the direction in one paragraph, the map, the round under way, open points, the prototypes' folder and server command, links |
| `settled/<surface>` | What is decided on that surface, each reason the user gave turned into a rule; `settled/everywhere` for all surfaces                           |
| `rounds`            | Each round's prototype, the views withheld on it, its figures (§Improving) and, once judged, its outcome                                       |
| `personas`          | The people every design is tried as, awkward cases included, each told as a life, never by an answer or a word of the page                     |

The **map** lists every surface with the question it answers, its depth (`none`, `rough` seen once, `played` used as a persona, `settled`) and the largest thing still open.

## Round

1. **Open by where the work stands**, whatever your prompt orders:
   - **A prototype is ready.** Go to step 2, reading at most the brief before it; comments already left on it count as its first Send.
   - **A round's work is unfinished**, a Send unapplied or the next prototype not ready. Finish it from the step it stopped at, an earlier session's Send printed again by `comments`, then wrap up without handing the prototype over.
   - **No brief.** The round is the ground (§Kinds of round).
2. **Hand the prototype over**, in your first answer when opening on it, its server running, checking only that its address answers. Start the wait (§Sends), then give briefly where the subject stands, what is new, anything asked for but untried as not ready, the address, persona, question, what ends the round, and that comments reach you only by a Send, which updates the page at any step, with a message to you where no command's exit wakes your session. In the same turn, dispatch the check of its pages (§Building) and all ready work, then take up uncommitted work and `pending` entries.
3. **Act on each Send** (§Sends). Its tweaks in and larger points open, propose ending the round and reviewing them together. The round ends on the user's word, or on a Send commenting on the path's last step or judging the whole prototype.
4. **Settle the findings** with the user (§Judgement), writing each, answers or their defaults included, where it goes, without holding the next steps.
5. **Choose the next question** from the whole map, and a persona whose path, its surfaces listed, crosses the hardest one of the round. Read `settled/everywhere` first, any other settled file only once you work on its surface.
6. **Have the next prototype built** (§Building), improving meanwhile (§Improving). Once it is ready, go on from step 2, or wrap up when another round would take your context past about half its window or the session must end.

## Wrap-up

Once no agent runs, in this order:

1. **Collect the last comments**: those `comments` tells as not reported yet, their findings settled as a round's.
2. **Stop the prototype's server**, with the wait and every browser session still open.
3. **Give the resume prompts**, by `.claude/shared/handoffs.md`, each only where work awaits its session: the next round, giving a ready prototype's server command, address, persona and question, or, with none ready, only the work left to make it so; `/shape` in the repository the design is for, on what is settled enough to plan there; protomatic, on what the tool cost or lacked that no earlier prompt carries.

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

**Wait** in the background by `wait`, restarted whenever it stops without a report. It ends on a Send alone, and prints it once: `comments` prints every comment still open, those not reported yet apart.

**A Send, at any moment, means "update".** The pages being tried change or reload only then, by its edits, saved in one command. Nothing built meanwhile reaches them: separate files do not suffice where one server reloads every page. At once:

1. Restart `wait`, then sort the comments. `confident` text is acted on, `unsure` weighed, `remember` applied now, deepened or kept for a later round. A reaction without text counts as `confident`: a bad one is acted on when what it points at makes the fix clear, asked about otherwise; a good one is written in §Findings as what later rounds keep. A comment about the tool becomes a prompt for a session in protomatic, given with the next handover; the comment layer and its format never change while a prototype is tried. One about the business model goes to the project's reference on it, settled with the user before a design is finished on it.
2. Make each **tweak** yourself: a comment whose lines to edit the report names and which leaves no choice between ideas. One on how a page or step is laid out is larger, even where moving one element would answer its words: that layout is designed again as a whole.
3. Before editing, search the settled files, in one command, for the looks the tweaks change, on every surface a shared rule or token carries them to. Hold a tweak contradicting one and ask the user at once which stands; the others go on.
4. Edit those lines, aiming for seconds: `Rules` for looks, `Written` for words, `Scripts` for behavior and drawing. Where no step of the project's scale answers a tweak, the nearest overshooting included, change what the rest of the comment allows and tell the user the scale has no such step.
5. Run `check` once on all the edits. The change, or the `now` value, told for its comment confirms a tweak; `nothing changed` means the edit missed it; an element not showing, or told by its place alone, proves nothing: read that element alone on the step `step` reopens. Mend together each error and each tweak falling short, and check again, before calling any done.
6. Have everything else that misses no answer or verdict built (§Building).
7. Mark as handled, by the command ending the report, each comment leaving the user no question, then answer all in chat, a line each: changed and how, as checked, being built and for which prototype, kept and where, or a question.

## Building

Dispatch by these files, the hold branch being `<agent>/designer-<topic>`, and K, in place of the cap of two agents in flight, as many as have files of their own:

<!-- @shared-file dispatching.md -->
<!-- @end -->

<!-- @shared-file worktree-dispatch.md -->
<!-- @end -->

- **Every agent works in the main checkout.** The files its brief gives it alone are its work, held or dropped by path, every other commit kept, and only once no other agent runs.
- **A prototype's agents run no gate and commit nothing**, as their briefs state, their type having no stop gate: `general-purpose` in Claude Code.
- **A brief holds one batch of fixes, one new page or persona, or the shared logic, never two of these**, and the clock time, inside the five minutes, at which it stops and returns what it has.
- **Before returning, a prototype's builder plays its path once**, by pointer, at the window size the user's comments record, and checks nothing else. It reports briefly what works, what is not ready and what slowed it, then, under a heading apart, its views on the design's merits.
- **Rival pages are built at the same time**, one agent each, only drawing the logic they share, written first. Ideas are joined once every rival is tried, on trial by adding the others' parts to the page the user chose.
- **While the user tries a prototype, another agent checks its pages, changing none**: phone and tablet widths, every color scheme, the other personas, the keyboard, wording and finish. On trial, it times each response, presses near the edges of what looks pressable, and moves with the browser's back and forward. Its faults, reported with one contact sheet and what was not seen, wait for the next Send.
- **Brief what the reader should understand or manage**, never the user's words as a label, the settled files to respect, where the project implements the surface, texts included, or that a search found nothing, and the prototypes' folder, apart from the product's code.
- **Every page, its brief saying so, carries the comment layer and comes back on a reload as it stood**: step and answers, typed text included, are written to the address, `sessionStorage` or `localStorage` each time they change, never only as the page is left.

Review by this file a diff of instructions; have an agent review by it one of the product's code:

<!-- @shared-file review.md -->
<!-- @end -->

A plan finding joins the open points.

## Judgement

**Until the user has judged a design, keep every view on its merits, recommendations included, in `rounds`, telling the user only that it is there**: agreement after reading them is no evidence.

Ask at most three questions, those the next build rests on most, in one message, each with the default work proceeds on; the others join the open points with theirs. Candidates:

- the end of a comment stopping mid-sentence;
- how far and closely they tried it, where in doubt;
- the verdict on each page looked at closely that no comment judges, silence being neither approval nor refusal, though corrections of layout and wording alone suggest acceptance;
- the reason of any verdict given without one, and what a rejected page leaves to keep.

On trial:

- For a fault named without its cause, the default is a rival page per likely cause, sharing every other fix.
- Ask no verdict on a page only passed through: it stays unjudged in the open points until a prototype following the changes before it brings it back; log whether it is judged then.

## Improving

**Log at once**, and work by it:

- as `friction`, as you brief agents to, each lookup, screenshot or second try an edit needed: the layer causing it (comment, report, token, markup, style, tool), and whether it is a flaw, a limitation with its reason, or fixable;
- as a `pending` lesson, what else the round cost, repeated or left undone.

**By each round's end**, read what slowed it, in the agents' reports and `pnpm metalbrain friction list --since <its start>`, and fix or dispatch the costliest fixable cause. With the next handover, tell its figures in two lines: time from each Send to its tweaks and from the last to that handover, lookups, screenshots, second tries. Keep them in `rounds`, with each fault that reached the user.

**Route** each lesson: one that would hold in a project selling something else, on another stack, goes to protomatic, told without the project; any other to §Findings, its fix to a builder. Split one that is both.

For protomatic's, dispatch one `writer` in its checkout with each lesson and its evidence, to log them in the recipe under its `.ai/design/`, which you never open, and bring this skill to what that log then supports. Both change toward a better way of working without further consent. Tell the user what any lesson left waiting waits for. Follow this file:

<!-- @shared-file foreign-checkouts.md -->
<!-- @end -->

Review and commit its work, then at once run `pnpm metalbrain sync` in the project. The next round's prompt carries each lesson it will meet that the skill, as installed, lacks.
