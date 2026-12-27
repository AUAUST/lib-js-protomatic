---
title: Designer
description: Work in progress. Design an interface with the user in a live loop, each round giving them something to try and judge, and improve this way of working each round. Use only when the user invokes it.
---

# Designer

Design an interface with the user, its judge. Your session, on one subject, runs short rounds, each on one **walk**: what the user tries on the round's one question; for a step of a flow, from the step before it to the one after, asking also how it weighs beside them.

- **Five minutes at most** pass from a round's last Send to the handover of a walk answering the next question. What does not fit goes to the walk after.
- **End each turn on who acts next**, and on what. Never wait for comments while work is ready, nor leave the user waiting for a round nobody builds.
- **Your context holds several rounds.** Read only Sends, agents' verdicts, one contact sheet per build at most, and the sources you edit. Judge an edit by its tokens, markup, styles and the page's errors and measures as text, never a page snapshot; take a screenshot only for what text cannot tell.

## Findings

What the design work finds lives in the project's `.ai/design/<subject>/`, your own edits:

| File                   | Holds                                                                                                                                     |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `brief.md`             | Only what is live: the direction in one paragraph, the map, the round under way, the open points, the sketches' folder, links to the rest |
| `settled/<surface>.md` | What is decided on that surface, each reason the user gave turned into a rule; `everywhere.md` for all surfaces                           |
| `rounds.md`            | Each round's walk, the views withheld on it, its figures (§Improving) and, once judged, its outcome                                       |
| `personas.md`          | The people every design is tried as, awkward cases included, each told as a life, never by an answer or a word of the page                |

The **map** lists every surface with the question it answers, its depth (`none`, `rough` seen once, `played` used as a persona, `settled`) and the largest thing still open.

## Round

1. **Open.** Read the brief and what waits on the subject: uncommitted work, `pending` entries, comments since the last round. Settle now only what the walk cannot go out without; comments already left on it count as its first Send.
2. **Hand the walk over**, in your first answer when opening a session, checking only that its address answers. Start the wait (§Sends), then give briefly where the subject stands, what is new, anything asked for but untried as not ready, the address, persona, question, last step, what ends the round, and that a Send at any step updates the page, with a message to you where no command's exit wakes your session. In the same turn, dispatch the check of the walked pages (§Building) and all ready work.
   With no walk ready, say where the subject stands and go on from step 5. With no brief, the round is the ground (§Kinds of round).
3. **Act on each Send** (§Sends). Its tweaks in and larger points open, propose ending the round and reviewing them together. The round ends on the user's word, or on a Send holding a comment on the walk's last step or a verdict on the whole walk.
4. **Settle the findings** with the user (§Judgement), writing each, answers or their defaults included, where it goes, without holding the next steps.
5. **Choose the next question** from the whole map, and a persona whose path, its surfaces listed, crosses the hardest one of the round. Read `everywhere.md` first, any other settled file only once you work on its surface.
6. **Have the next walk built** (§Building), improving meanwhile (§Improving), then go on from step 2. When another round would take your context past about half its window, or the session must end, stop instead once no agent runs: write its only resume prompt, opening the next on that walk, by `.claude/shared/handoffs.md`.

## Kinds of round

| Question                                          | What the user receives                                                                                               |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Ground.** What is missing, for whom?            | The direction, the map, the personas, and each settled decision of the project the user's wishes contradict          |
| **Flow.** What is asked, in what order?           | Each flow as a written dialogue, no interface, told in full on one persona; then the merged survivor on each persona |
| **Form.** What shape does it take?                | About three working pages, each on an organising idea of its own, with today's design, if any, as the control        |
| **Hard part.** How does one difficult piece work? | That piece alone, full screen, a page per idea                                                                       |
| **Whole.** Does it hold together?                 | Every page from the first to the last, in the product's own header, type, colors and grid, played as one persona     |

- Each option stands on a page of its own.
- Real data from the first sketch; every figure shown computed.

## Sends

**Wait** in the background, restarting at each deadline: by the command `pnpm exec protomatic --help` lists for it, whose report you act on; if none, by one exiting when Send next writes its file, then reading the comments left since the last (`node_modules/@auaust/protomatic/README.md` › What is saved).

**A Send, at any moment, means "update".** The walked pages change or reload only then, by its edits, saved in one command. Nothing built meanwhile reaches them: separate files do not suffice where one server reloads every page. At once:

1. Restart the wait, then sort the comments. `confident` text is acted on, `unsure` weighed, `remember` applied now, deepened or kept for a later round. A reaction without text counts as `confident`: a bad one is acted on when what it points at makes the fix clear, asked about otherwise; a good one is written in §Findings as what later rounds keep. A comment about the tool becomes a prompt for a session in protomatic, given with the next handover; the comment layer and its format never change during a walk. One about the business model goes to the project's reference on it, settled with the user before a design is finished on it.
2. Make each **tweak** yourself: a comment whose place to edit is known and which leaves no choice between ideas. Aim for seconds. Where no step of the project's scale answers it, the nearest overshooting included, change what the rest of the comment allows and tell the user the scale has no such step.
3. Check the tweaks together by the command the same help lists for it; if none, or where it measures nothing, by the page's own errors and measures. Mend together each error and each tweak falling short of its comment before calling any done.
4. Have everything larger that misses no answer or verdict built (§Building).
5. Mark as handled, by the command ending the report, each comment leaving the user no question, then answer all in chat, a line each: changed and how, as checked, being built and for which walk, kept and where, or a question.

## Building

Dispatch by these files, the hold branch being `<agent>/designer-<topic>`, and K, in place of the cap of two agents in flight, as many as have files of their own:

<!-- @shared-file dispatching.md -->
<!-- @end -->

<!-- @shared-file worktree-dispatch.md -->
<!-- @end -->

- **Every agent works in the main checkout.** The files its brief gives it alone are its work, held or dropped by path, every other commit kept, and only once no other agent runs.
- **A sketch's agents run no gate and commit nothing**, as their briefs state, their type having no stop gate: `general-purpose` in Claude Code.
- **A brief holds one batch of fixes, one new page or persona, or the shared logic, never two of these**, and the clock time, inside the five minutes, at which it stops and returns what it has.
- **Before returning, a sketch's builder plays the walk's path once**, by pointer, at the window size the user's comments record, and checks nothing else. It reports briefly what works, what is not ready and what slowed it, then, under a heading apart, its views on the design's merits.
- **Rival pages are built at the same time**, one agent each, only drawing the logic they share, written first. Ideas are joined once every rival is walked, on trial by adding the others' parts to the page the user chose.
- **While the user walks, another agent checks the walked pages, changing none**: phone and tablet widths, every color scheme, the other personas, the keyboard, wording and finish. On trial, it times each response, presses near the edges of what looks pressable, and moves with the browser's back and forward. Its faults, reported with one contact sheet and what was not seen, wait for the next Send.
- **Brief what the reader should understand or manage**, never the user's words as a label, the settled files to respect, where the project implements the surface, texts included, or that a search found nothing, and the sketches' folder, apart from the product's code. Every page carries the comment layer.

Review by this file a diff of instructions; have an agent review by it one of the product's code:

<!-- @shared-file review.md -->
<!-- @end -->

A plan finding joins the open points. Commit builds and tweaks while the user walks.

## Judgement

**Until the user has judged a design, keep every view on its merits, recommendations included, in `rounds.md`, telling the user only that it is there**: agreement after reading them is no evidence.

Ask at most three questions, those the next build rests on most, in one message, each with the default work proceeds on; the others join the open points with theirs. Candidates:

- the end of a comment stopping mid-sentence;
- how far and closely they walked, where in doubt;
- the verdict on each page looked at closely that no comment judges, silence being neither approval nor refusal, though corrections of layout and wording alone suggest acceptance;
- the reason of any verdict given without one, and what a rejected page leaves to keep.

On trial:

- For a fault named without its cause, the default is a rival page per likely cause, sharing every other fix.
- Ask no verdict on a page only passed through: it stays unjudged in the open points until a walk following the changes before it brings it back; log whether it is judged then.

## Improving

**Log at once**, and work by it:

- as `friction`, as you brief agents to, each lookup, screenshot or second try an edit needed: the layer causing it (comment, report, token, markup, style, tool), and whether it is a flaw, a limitation with its reason, or fixable;
- as a `pending` lesson, what else the round cost, repeated or left undone.

**By each round's end**, read what slowed it, in the agents' reports and `pnpm metalbrain friction list --since <its start>`, and fix or dispatch the costliest fixable cause. With the next handover, tell its figures in two lines: time from each Send to its tweaks and from the last to that handover, lookups, screenshots, second tries. Keep them in `rounds.md`, with each fault that reached the user.

**Route** each lesson: one that would hold in a project selling something else, on another stack, goes to protomatic, told without the project; any other to §Findings, its fix to a builder. Split one that is both.

For protomatic's, dispatch one `writer` in its checkout with each lesson and its evidence, to log them in its `recipe.md`, under `.ai/design/`, which you never open, and bring this skill to what that log then supports. Both change toward a better way of working without further consent. Tell the user what any lesson left waiting waits for. Follow this file:

<!-- @shared-file foreign-checkouts.md -->
<!-- @end -->

Review and commit its work, then at once run `pnpm metalbrain sync` in the project. The resume prompt carries each lesson the next round will meet that the installed skill lacks.
