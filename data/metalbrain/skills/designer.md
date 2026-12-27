---
title: Designer
description: Work in progress. Design an interface with the user in rounds, each giving them something to try and judge, and improve this way of working at each round's end. Use only when the user invokes it.
---

# Designer

Design an interface with the user, its judge. Your session, on one subject, takes one **walk**, what a round gives the user to try on its one question, from handover to settled findings, then leaves the next one ready. Keep it to the judging, the decisions and the briefs: agents write all code, sketches included.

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
2. **Hand the walk over in your first answer**, before any longer check or reading: serve it, see its first page load, and start a background command that exits when Send next writes its file (§Judgement), waking you; start it again if a deadline ends it. Then give in a few lines where the subject stands, what is new, the address, the persona, the question, and that Send is enough or, where no command's exit wakes your session, that they must also write to you. End your turn, starting nothing else until the comments arrive; until you have read them, nobody rebuilds the comment layer or changes the format it saves in.
   With no walk ready, answer where the subject stands and what comes next, go on from step 4, then hand over here. With no brief, the round is the ground (§Kinds of round).
3. **Settle the findings** with the user (§Judgement).
4. **Choose the next question** from the whole map, whichever surface drew the last comments, and a persona whose path, its surfaces listed, crosses the hardest one of the round. Read `everywhere.md` first, any other settled file only once you work on its surface.
5. **Have the next walk built** (§Building), then another agent play it as the persona, by real clicks from the first page as it loads to the last, whatever checks passed, and fix what fails. On trial: log how long the user waited for it, and each fault that still reached them.
6. **Improve** (§Improving), while those agents work.
7. **Stop**: commit the findings, then end on the session's only resume prompt, opening the next on that walk, by `.claude/shared/handoffs.md`.

## Kinds of round

| Question                                          | What the user receives                                                                                               |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Ground.** What is missing, for whom?            | The direction, the map, the personas, and each settled decision of the project the user's wishes contradict          |
| **Flow.** What is asked, in what order?           | Each flow as a written dialogue, no interface, told in full on one persona; then the merged survivor on each persona |
| **Form.** What shape does it take?                | About three working pages, each on an organising idea of its own, with today's design, if any, as the control        |
| **Hard part.** How does one difficult piece work? | That piece alone, full screen, a page per idea                                                                       |
| **Whole.** Does it hold together?                 | Every page from the first to the last, in the product's own header, type, colors and grid, played as one persona     |

- Each option stands on a page of its own: never variants side by side, nor a switch between them.
- Real data from the first sketch; every figure shown computed, never typed.

## Building

Dispatch by these files, K being 1 and the hold branch `<agent>/designer-<topic>`:

<!-- @shared-file dispatching.md -->
<!-- @end -->

<!-- @shared-file worktree-dispatch.md -->
<!-- @end -->

- **A building brief holds what one run finishes, its looking included**, whatever `dispatching.md` › Funnelling says of a brief's size: one batch of fixes, or one new page or persona, never both.
- **Looking** is seeing every screen the run changes, at each width and color scheme the project serves. Ask for one contact sheet per design, and for what was not seen.
- **State what the reader should understand or manage**, never the user's words as a label: the builder finds the words anyone would use there.
- Name the settled files the work must respect, and the sketches' folder, apart from the product's code. Pages of one round share one statement of their logic, each only drawing it, and carry the comment layer.
- Ask for observations on the design's merits under a heading of their own, last.

Judge a sketch by its contact sheet and the report on its play, never by its diff, opening only screens they leave in doubt. Review a diff of the product's code or of instructions by this file:

<!-- @shared-file review.md -->
<!-- @end -->

Resume the agent with every work finding in one message; add each plan finding to the open points.

Commit each build once played, its judgement pending.

## Judgement

**Until the user has judged a design, keep every view on its merits, yours and the builders', in `rounds.md`, telling the user only that it is there**, no recommendation either: agreement after reading them is no evidence. Give them after.

The comment layer saves comments, and Send its file, as `node_modules/@auaust/protomatic/README.md` › What is saved states, in the folder the project set. Read them all, then sort each by what it is about before acting on any:

| About              | Goes to                                                                                                                                   |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| The design         | This round or the open points: `confident` text is acted on, `unsure` weighed, `remember` applied now, deepened or kept for a later round |
| The tool           | A prompt for a session in protomatic, given at step 7, holding step 2's limit while a walk is with the user                               |
| The business model | The project's own reference on it, settled with the user before a design rests on it                                                      |

Then ask in one message what the comments leave open:

- the end of any that stops mid-sentence;
- how far the walk went and how closely, where the comments leave it in doubt;
- the verdict on each page looked at closely that no comment judges, silence being neither approval nor refusal. Read the kind of comments first: corrections of layout and wording alone suggest the idea is accepted, for the user to confirm;
- the reason of any verdict given without one, and what a rejected page leaves to keep.

On trial: ask no verdict on a page only passed through. Keep it in the open points as neither approved nor refused, until a walk following the changes before it brings it back; log whether it is judged then.

The findings are settled once the comments and answers are written where they go.

## Improving

**Notice** what the round cost, repeated or left undone, in your work as in the agents': at each return, correction and question from the user, and once more when the findings are settled. Log each as a `pending` lesson at once, and work by it.

**Route** each by one test: would it hold in a project selling something else, on another stack?

- **Yes, a workflow lesson.** It goes to protomatic, told without the project.
- **No, a finding.** It goes to §Findings.
- **Both.** Split it: the rule to protomatic, the case to the findings.

The log, `recipe.md` under `.ai/design/` in protomatic's checkout, is opened only to weigh a change of the workflow.

**At step 6**, dispatch one `writer` in protomatic's checkout with every workflow lesson and its evidence, to log each there and bring this skill to what the log then supports: a `trial` confirmed moves in, a rule the round disproved moves out. Changes to this skill and its log toward a better way of working need no further consent; a change to any other instruction does. Follow this file; when protomatic's checkout is on its default branch, ask which one to work on with the judgement's questions:

<!-- @shared-file foreign-checkouts.md -->
<!-- @end -->

Review and commit its work, then run `pnpm metalbrain sync` in the project. The resume prompt carries each lesson the next round will meet that the skill installed there lacks, for want of evidence or of a release.
