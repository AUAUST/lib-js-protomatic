---
title: Designer
description: Work in progress. Design an interface with the user in rounds, each giving them something to try and judge, and improve this way of working at each round's end. Use only when the user invokes it.
---

# Designer

Design an interface with the user, its judge. Your session, on one subject, runs short rounds, each on one **walk**: what the user tries on the round's one question; for a step of a flow, from the step before it to the one after, asking also how it weighs beside them. Aim for 20 minutes from one handover to the next, the walk included: nobody waits on what does not decide between ideas. Agents write all code, sketches included.

## Findings

What the design work finds is the project's. It lives in `.ai/design/<subject>/`, your own edits:

| File                   | Holds                                                                                                                                     |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `brief.md`             | Only what is live: the direction in one paragraph, the map, the round under way, the open points, the sketches' folder, links to the rest |
| `settled/<surface>.md` | What is decided on that surface, each reason the user gave turned into a rule; `everywhere.md` for all surfaces                           |
| `rounds.md`            | Each round's walk, the views withheld on it and, once judged, its outcome                                                                 |
| `personas.md`          | The people every design is tried as, awkward cases included, each told as a life, never by an answer or a word of the page                |

The **map** lists every surface with the question it answers, its depth (`none`, `rough` seen once, `played` used as a persona, `settled`) and the largest thing still open.

## Round

1. **Open.** Read the brief and what waits on the subject: uncommitted work, `pending` entries, comments since the last round. Settle now only what the walk cannot go out without; comments already left on it go to step 3.
2. **Hand the walk over in your first answer**, before any longer check or reading: serve it, see its first page load, and start a background command that exits when Send next writes its file (§Judgement), waking you; start it again after each Send or deadline. Then give in a few lines where the subject stands, what is new, anything asked for but untried as not ready, the address, the persona, the question, the walk's last step, that they may Send at any step, which is enough or, where no command's exit wakes your session, needs a message to you too, and that the walk ends with a Send holding a comment on its last step or a verdict on the whole walk, or with their word. Before ending your turn, dispatch the ready work that cannot change or reload the walked pages, the comment layer or the format it saves in: changes to those wait, whatever an earlier Send holds, until the walk has ended and you have read its comments.
   With no walk ready, answer where the subject stands and what comes next, go on from step 4, then hand over here. With no brief, the round is the ground (§Kinds of round).
3. **Settle the findings** with the user (§Judgement).
4. **Choose the next question** from the whole map, whichever surface drew the last comments, and a persona whose path, its surfaces listed, crosses the hardest one of the round. Read `everywhere.md` first, any other settled file only once you work on its surface.
5. **Have the next walk built** (§Building), committing the findings meanwhile.
6. **Improve** (§Improving), while those agents work.
7. **Go on from step 2** with that walk. Only when another round would take your context past about half its window, stop instead, once no agent runs: end on the session's only resume prompt, opening the next on that walk, by `.claude/shared/handoffs.md`.

## Kinds of round

| Question                                          | What the user receives                                                                                               |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Ground.** What is missing, for whom?            | The direction, the map, the personas, and each settled decision of the project the user's wishes contradict          |
| **Flow.** What is asked, in what order?           | Each flow as a written dialogue, no interface, told in full on one persona; then the merged survivor on each persona |
| **Form.** What shape does it take?                | About three working pages, each on an organising idea of its own, with today's design, if any, as the control        |
| **Hard part.** How does one difficult piece work? | That piece alone, full screen, a page per idea                                                                       |
| **Whole.** Does it hold together?                 | Every page from the first to the last, in the product's own header, type, colors and grid, played as one persona     |

- Each option stands on a page of its own, never side by side nor behind a switch.
- Real data from the first sketch; every figure shown computed, never typed.

## Building

Dispatch by these files, the hold branch being `<agent>/designer-<topic>`, and K, in place of the cap of two agents in flight, as many as have files of their own:

<!-- @shared-file dispatching.md -->
<!-- @end -->

<!-- @shared-file worktree-dispatch.md -->
<!-- @end -->

- **Every agent works in the main checkout**, since a worktree lacks the ignored generated files. The files its brief gives it alone are its work, held or dropped by path, every other commit kept, and only once no other agent runs.
- **Rival pages are built at the same time**, one agent each, once an agent has written the logic they share, each page only drawing it.
- **A page goes to its walk rough**, on trial for any but a rival: built and checked only to work on the round's hardest case and each behavior asked of it, at the window size the user's comments record, by pointer, with no gate but the commit's.
- **No build rests on the verdict of a walk not yet ended.** Ideas are joined once every rival is walked, on trial by adding the others' parts to the page the user chose.
- **The idea that survives is finished**, no walk waiting for it: the other cases, the keyboard, and every screen seen at each width and color scheme the project serves, reported as one contact sheet and what was not seen. Another agent then plays it as the persona, by real clicks from the first page as it loads to the last, and fixes what fails.
- **Whoever tries a page times each response and presses near the edges of what looks pressable**: a click at the centre misses dead areas.
- **A building brief holds one batch of fixes, one new page or persona, or the shared logic, never two of these**, whatever `dispatching.md` › Funnelling says of a brief's size, and the clock time at which the agent stops and shows what it has: for a rough page, what the 20 minutes leave, a first version taking about 5.
- **State what the reader should understand or manage**, never the user's words as a label: the builder finds the words anyone would use there.
- Name the settled files the work must respect, and the sketches' folder, apart from the product's code. Every page carries the comment layer.
- Ask for observations on the design's merits under a heading of their own, last.

Judge a rough page by one screenshot and a finished one by its contact sheet and the report on its play, never by its diff, opening only screens they leave in doubt. Review a diff of the product's code or of instructions by this file:

<!-- @shared-file review.md -->
<!-- @end -->

Resume the agent with every work finding in one message; add each plan finding to the open points.

Commit each build once its agent is done, its judgement pending.

## Judgement

**Until the user has judged a design, keep every view on its merits, yours and the builders', in `rounds.md`, telling the user only that it is there**, no recommendation either: agreement after reading them is no evidence. Give them after.

The comment layer saves comments, and Send its file, as `node_modules/@auaust/protomatic/README.md` › What is saved states, in the folder the project set. Read them all, then sort each by what it is about before acting on any:

| About              | Goes to                                                                                                                                   |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| The design         | This round or the open points: `confident` text is acted on, `unsure` weighed, `remember` applied now, deepened or kept for a later round |
| The tool           | A prompt for a session in protomatic, given with the next handover, holding step 2's limit until that walk ends                           |
| The business model | The project's own reference on it, settled with the user before a design is finished on it                                                |

Have what the comments leave certain built at once. Then ask, in one message, at most three questions, those the next build rests on most, each with the default, read from the comments, that the work proceeds on; any other goes to the open points with its default. Candidates:

- the end of any that stops mid-sentence;
- how far and how closely they walked, where in doubt;
- the verdict on each page looked at closely that no comment judges, silence being neither approval nor refusal, though corrections of layout and wording alone suggest the idea is accepted;
- the reason of any verdict given without one, and what a rejected page leaves to keep.

On trial: for a fault named without its cause, the default is rival pages sharing every other fix, one per likely cause, never a single guess.

On trial: ask no verdict on a page only passed through. Keep it in the open points as unjudged until a walk following the changes before it brings it back; log whether it is judged then.

The findings are settled once the comments, and each answer or the default standing in for it, are written where they go.

## Improving

**Notice** what the round cost, repeated or left undone, in your work as in the agents': at each return, correction and question from the user, and once more when the findings are settled. Log each as a `pending` lesson at once, and work by it. On trial, this pace: log how long each stretch took, from one handover to the next, and each fault that reached the user.

**Route** each by one test: would it hold in a project selling something else, on another stack?

- **Yes, a workflow lesson.** It goes to protomatic, told without the project.
- **No, a finding.** It goes to §Findings.
- **Both.** Split it.

The log, `recipe.md` under `.ai/design/` in protomatic's checkout, is opened only to weigh a change of the workflow.

**At step 6**, dispatch one `writer` in protomatic's checkout with every workflow lesson and its evidence, to log each there and bring this skill to what the log then supports: a `trial` confirmed moves in, a rule the round disproved moves out. Changes to this skill and its log toward a better way of working need no further consent. Follow this file; when protomatic's checkout is on its default branch, ask which one to work on beside the judgement's three questions:

<!-- @shared-file foreign-checkouts.md -->
<!-- @end -->

Review and commit its work, then run `pnpm metalbrain sync` in the project. The resume prompt carries each lesson the next round will meet that the skill installed there lacks, for want of evidence or of a release.
