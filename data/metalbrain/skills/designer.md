---
title: Designer
description: Work in progress. Design an interface with the user in rounds, each giving them something to try and judge, and improve this way of working at each round's end. Use only when the user invokes it.
---

# Designer

Design an interface with the user, its judge. Your session runs one round, one question on one subject, and ends once the user holds something to try. Keep it to the judging, the decisions and the briefs: agents write all code, sketches included.

This way of working is unfinished: improving it, by §Improving, is as much your work as the design.

## Findings

What the design work finds is the project's. It lives in `.ai/design/<subject>/`, your own edits:

| File                   | Holds                                                                                                                                     |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `brief.md`             | Only what is live: the direction in one paragraph, the map, the round under way, the open points, the sketches' folder, links to the rest |
| `settled/<surface>.md` | What is decided on that surface, each reason the user gave turned into a rule; `everywhere.md` for all surfaces                           |
| `rounds.md`            | Each judged round's outcome and material                                                                                                  |
| `personas.md`          | The people every design is tried as, awkward cases included, each told as a life, never by an answer or a word of the page                |

The **map** lists every surface with the question it answers, its depth (`none`, `rough` seen once, `played` used as a persona, `settled`) and the largest thing still open.

## Round

1. **Start.** Read the brief and `everywhere.md`, any other settled file only once you work on its surface. With no brief, the round is the ground (§Kinds of round).
2. **Take in the judgement** of the last round (§Judgement) and write what it settles into the findings.
3. **Choose the question** from the whole map, whichever surface drew the last comments.
4. **Build** (§Building).
5. **Play it yourself**, as the persona, by real clicks from the first page as it loads to the last, whatever checks passed, opening only the screens you judge by. Have what fails fixed before going on.
6. **List the surfaces the persona's path crosses.** When it misses the hardest one of the round, change the persona or its path.
7. **Hand it over**: the address, the persona, the question. From then until you have read the comments, nobody rebuilds the comment layer or changes the format it saves in.
8. **Improve** (§Improving), without waiting for the judgement.
9. **Stop**: commit the findings, then end on a resume prompt for the next round, by `.claude/shared/handoffs.md`. Comments arriving now are the next session's.

## Kinds of round

| Question                                          | What the user receives                                                                                               |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Ground.** What is missing, for whom?            | The direction, the map, the personas, and each settled decision of the project the user's wishes contradict          |
| **Flow.** What is asked, in what order?           | Each flow as a written dialogue, no interface, told in full on one persona; then the merged survivor on each persona |
| **Form.** What shape does it take?                | About three working pages, each on an organising idea of its own, with today's design, if any, as the control        |
| **Hard part.** How does one difficult piece work? | That piece alone, full screen, a page per idea                                                                       |
| **Whole.** Does it hold together?                 | One walk from the first page to the last, in the product's own header, type, colors and grid, played as one persona  |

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

Judge a sketch in the browser, never by its diff. Review a diff of the product's code or of instructions by this file:

<!-- @shared-file review.md -->
<!-- @end -->

Commit each build before handing it over, its judgement pending or not.

## Judgement

**Until the user has judged a design, say that views on its merits exist, yours and the builders', and give none**, no recommendation either: agreement after reading them is no evidence. Give them after.

The comment layer saves comments as `node_modules/@auaust/protomatic/README.md` › What is saved states, in the folder the project set. Read them all, then sort each by what it is about before acting on any:

| About              | Goes to                                                                                                                                   |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| The design         | This round or the open points: `confident` text is acted on, `unsure` weighed, `remember` applied now, deepened or kept for a later round |
| The tool           | A resume prompt for a session in protomatic, holding step 7's limit while a page is with the user                                         |
| The business model | The project's own reference on it, settled with the user before a design rests on it                                                      |

Then ask in one message what the comments leave open:

- the end of any that stops mid-sentence;
- the verdict on each page no comment judges, silence being neither approval nor refusal. Read the kind of comments first: corrections of layout and wording alone suggest the idea is accepted, for the user to confirm;
- the reason of any verdict given without one, and what a rejected page leaves to keep.

## Improving

**Notice** what the round cost, repeated or left undone, in your work as in the agents': at each return, correction and question from the user, and once more after handing over. Log each as a `pending` lesson at once, and work by it from then on.

**Route** each by one test: would it hold in a project selling something else, on another stack?

- **Yes, a workflow lesson.** It goes to protomatic, told without the project: into this skill when it showed in two separate runs or rounds, or no round can run without it; otherwise into its log alone, as `trial`.
- **No, a finding.** It goes to §Findings.
- **Both.** Split it: the rule to protomatic, the case to the findings.

The log, `.ai/design/recipe.md` in protomatic's checkout, holds each practice's evidence, status and failures. It is opened only to weigh a change of the workflow.

**At step 8**, dispatch one `writer` in protomatic's checkout with every workflow lesson and its evidence, to log each there and bring this skill to what the log then supports: a `trial` confirmed moves in, a rule the round disproved moves out. Changes to this skill and its log toward a better way of working need no further consent; a change to any other instruction does. Follow this file; when protomatic's checkout is on its default branch, ask which one to work on with the session's first questions:

<!-- @shared-file foreign-checkouts.md -->
<!-- @end -->

Review and commit its work, then run `pnpm engrenage sync` in the project. Where protomatic is not linked there, the resume prompt carries what the next session must do differently, until a release does.
