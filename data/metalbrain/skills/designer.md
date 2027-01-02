# Designer

Design an interface with the user, its judge. Your session runs one round, on one subject and one question, through all its stages (§Variants); the user tries it on a **prototype** (§Where it lives). Any other question takes a session of its own, by a resume prompt. A part of a larger interface is shown among its neighbors, asking also how it weighs beside them.

- **Your context is for the user's comments, over several Sends.** Read only what the standing agent passes on (§Sends), agents' reports, the brief's map and open points and, at the round's end, the friction list, the user's remarks on Protomatic and a writer's diff. Never open a source, settled file, page or screenshot, even for a one-word edit: agents do.
- **Five minutes at most** pass from the round's last Send to the resume prompt opening on a prototype answering the next question. What does not fit goes to a later one.
- **A prototype is ready** once built, tried by its builder (§Building) and the Sends before it applied. Give the resume prompt opening on it at once, unasked, even while the user still tries yours: its own session alone serves it and waits on it.
- **Run `pnpm protomatic` and local servers outside any command sandbox**: inside one they fail.
- **End on who acts next**, and on what, each turn that holds news for the user, never waiting while work is ready. End any other without a word.

## Findings

The findings live in Markdown in the project's `.ai/design/<subject>/`. One agent at a time writes them, from what you give it, and reports each contradicting a settled one:

| File                | Holds                                                                                                                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `brief`             | Only what is live: the direction in a paragraph, the map, the round under way, open points, how its prototypes run, links                                   |
| `settled/<surface>` | What is decided on that surface, each reason the user gave turned into a rule, naming the shared piece that holds it; `settled/everywhere` for all surfaces |
| `rounds`            | Each round's prototype, the views withheld on it, its figures (§Improving) and, once judged, its outcome                                                    |
| `personas`          | The people every design is tried as, awkward cases included, each told as a life, never by an answer or a word of the page                                  |

How the prototypes run is where they live and their server command, each persona's account and data, and the steps only the user reaches.

The **map** lists every surface with its question, its depth (`none`, `rough` seen once, `played` used as a persona, `settled`) and the largest thing still open.

## Where it lives

All of a round is tracked in the project designed, bar what the comments' folder ignores by itself.

- **The product has the surface.** Its own page is the prototype, edited by the project's rules. A round tunes what is built or compares **variants** of it; larger work joins the open points, for `/shape`. Variants stand in the page's code behind a switch only development shows. A choice deletes the losers in the same round, those a joined design draws from once the user kept it, the last one left becoming the page: none ships.
- **The product lacks it.** A prototype stands in the project's one environment for rounds, linted, in a folder of its own with its comments beside it. Neither the product nor another prototype imports it, and it is deleted once judged and built, and once `pnpm protomatic comments <folder>` prints no `code:` text.
- **The product's service is real.** No agent writes to it, an order, account or sign-in included, unless the user allows that write.

## Round

1. **Open by where the work stands**, whatever your prompt orders:
   - **A prototype is ready.** Go to step 2 from your prompt alone; a Send already made on it is its first.
   - **A round's work is unfinished**, a Send unapplied or the next prototype not ready. Have it finished from the step it stopped at, a Send by the standing agent, then wrap up.
   - **No brief.** The round is the ground (§Kinds of round).
2. **Hand the prototype over** in your first answer, its server running, checking only that its address answers. Start the standing agent and your wait (§Sends). Dispatch at once the checks of its pages, as at each later stage, and all ready work. From here on, name only the page's addresses and controls its builder returned as tried there. Tell briefly, at a later stage only what changed:
   - the address, persona, question and what ends the round;
   - what became of each thing approved or asked for before;
   - as questions, the facts the design needs and the project lacks;
   - that Keep and Drop choose between variants and, in a handled comment, judge its edit, which a reply adjusts;
   - that a comment can be written before picking its element;
   - that all this is read only at a Send, which updates the page at any step and is answered on it, with a message to you where no command's exit wakes your session.
3. **Take up what is passed on** (§Sends). Once larger points are open, propose ending the round to review them. It ends on the user's word, or on a comment passed on that judges the whole prototype, neither one variant nor the one page `The whole page` names. Before step 4, whatever ends it, on trial, tell the user, in a message of its own, each condition of viewing the question names that no verdict was given in, and how to try it there: left unjudged, it joins the open points.
4. **Close the round** once `pnpm protomatic proofs <folder>` lists none, asking the user to judge each one waiting for them. Tell the standing agent it is over; once it has stopped, stop your wait and the server if you started it, telling the user so. Have an agent bring settled edits of the product's pages, once any choice between variants is made, past the project's checks and return the widths each leaves as they were or no verdict holds at (step 5): tell the user those, then commit the edits.
5. **Settle the findings** with the user (§Judgement), having them written meanwhile, defaults included. Their writer reads the whole exchange of each comment of the round, its `entries`, `replies` and `judgement` in the folder's `comments.json`, its answer and `earlier` ones in `answers.json`: what is kept for later or was never sent joins the open points, what is praised is what later rounds keep, and it reports the questions §Judgement lists. A verdict holds only at the widths both reached by what it judges and drawn by the same rules as the window it was given in, its comment's `window` unless anything shows another device: the finding names them, any other width joining the open points. A rule is settled only with the shared piece of the project holding it: have a missing one built in this round, or, when a finished page shares it, left to the final page as an open point. A piece built or changed after the round's checks passes them again, on every surface drawing it, before its commit.
6. **Choose the next question** from the whole map, and a persona whose path, its surfaces listed, crosses the hardest one of the round. Have its prototype built (§Building), then wrap up.

**Your context past about half its window mid-round.** Close as in step 4, proofs left standing, and wrap up, the prompt opening on the same prototype, only edits no open choice holds being committed.

## Wrap-up

Once the findings are written, the open remarks printed by `remarks` and no agent runs, a ready prototype's prompt alone never waiting for these:

1. **Give the resume prompts**, by `.claude/shared/handoffs.md`, each only where work awaits its session:
   - the next round: all step 2 tells of a ready prototype, with its server command and comments' folder, or only the work left to make one ready;
   - `/shape` in the repository the design is for, on what is settled enough to plan, on the comments holding a `code:` text, for review, or on both. Of these comments, give only the ids `pnpm protomatic comments <folder> | grep -E '^(Id|code): ' | grep -B 1 '^code: ' | grep '^Id: '` lists, the command printing them, `pnpm protomatic comments <folder>`, and that each, once reviewed, is answered `done` by `pnpm protomatic answer`, its note telling what became of it;
   - protomatic, on what the tool cost or lacked and on each remark, told without the project; then answer those remarks as done, with `protomatic answer`.
2. **Then commit**, take up `pending` entries and have protomatic's lessons logged (§Improving).

## Kinds of round

| Question                                          | What the user receives                                                                                               |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Ground.** What is missing, for whom?            | The direction, the map, the personas, and each settled decision of the project the user's wishes contradict          |
| **Flow.** What is asked, in what order?           | Each flow as a written dialogue, no interface, told in full on one persona; then the merged survivor on each persona |
| **Form.** What shape does it take?                | Variants (§Variants), with today's design, if any, as the control                                                    |
| **Hard part.** How does one difficult piece work? | That piece alone, full screen, in variants                                                                           |
| **Whole.** Does it hold together?                 | Every page from the first to the last, in the product's own header, type, colors and grid, played as one persona     |

## Variants

- **A round narrows to one design by stages**, each a set of variants judged together: around ten early on, about three of them picked and each explored again, down to one. Take fewer rather than force any: what differs only by degree is one variant carrying its open question.
- **Keep and Drop on variants close a stage**, opening the report of their Send. On trial, brief the next stage from what is kept and all that Send says, once the comments its report names unanswered, if any, are answered (§Sends). One variant kept answers the question, unless that Send asks for another direction. Ask about one left without either, never inferring it from praise or silence; it stays meanwhile.
- **Early ones are rough**, judged side by side at a glance, on trial; those picked are made whole and tried alone.
- **They arrange the project's own pieces on its scale.** A new visual language is only ever a round's stated question, naming what it would replace everywhere.

## Sends

A Send means "update", and so does a change asked for in chat, which takes the same routes. One **standing agent** waits for each, edits the pages being tried, which change only as this section says, and answers every comment on them. Dispatch it once a round, in the background, on Sonnet, to follow:

{{answering}}

- **Its brief** opens with a `Thoroughness:` line, here `standard`, then gives that file, the comments' folder, the files it may edit, the settled files, the steps only the user reaches and any write to a real service the user allowed.
- **Edits you send it** are made at once, the user told that their page reloads, when they asked for them in chat or a fault misleads their judgement; tell it to keep any other for the next Send.
- **A notice that it ended a turn** is no news unless it tells what became of what you sent: call no tool. Replace it only when it stops or can take no more.
- **The user tells of a lost connection or an unsaved comment.** Until their next Send, have no agent edit the tried pages, which reloads them, and ask the user to keep theirs open.
- **The end of its own `wait` wakes it.** Have it act on a Send your report or the user tells you is unanswered. Only once it slept through that end, tell it you hold the wait, then run it and send it each report's file, unread and untold to the user.

**What it passes on** ends your own background `pnpm protomatic wait <folder> --passed-on`, on your prototype alone, as any `wait` the whole command, neither redirected nor piped, its report read where that task keeps its output, restarted at once and whenever it stops without a report:

1. Route each comment, its `code:` texts aside: nobody acts on or copies them, `/shape` reviewing them after the round (§Wrap-up). One on the tool goes to protomatic's resume prompt: the comment layer never changes while a prototype is tried. One on the business model goes to the project's reference on it, settled with the user before a design is finished on it. One against a settled look is a question to the user. Any other missing no answer or verdict is built (§Building), a layout, `Floating` included, designed again as a whole.
2. Never have the pages being tried edited by another agent, bar the builder adding a next stage, whose files you then give the standing agent: an edit this settles on them, or a fault their check finds, goes to that agent, or, after the round's last Send, to the next prototype's builder. On trial, nobody edits a closed stage, which you tell the standing agent of when chat closed it: the next stage's builder reads its comments itself, and you send it only what chat and the check add. Where none follows, name the kept variant's files to the standing agent with the edits.
3. Answer each on its page by `protomatic answer`: `done --proof` while a proof of it stands, otherwise `passed-on --code` where it holds a `code:` text, or `done`, its note telling what became of it, where, and the widths an edit left as they were; or `awaiting`, its question as the note. Tell in chat only those you ask about or have built, a line each.

## Building

Dispatch by these files, the hold branch being `<agent>/designer-<topic>`, and K, in place of the cap of two agents in flight, as many as have files of their own:

{{dispatching}}

{{worktree-dispatch}}

- **Every agent works in the main checkout**, except one designing a layout of the product's pages again while the user tries them: it takes a worktree, joined once the round is closed. The files its brief gives it alone are its work, held or dropped by path, other commits kept, only once no other agent runs.
- **A brief names the file its agent follows**, never repeating it, for an agent type without a stop gate: `general-purpose` in Claude Code. The file of all but the standing agent:

  {{building}}

- **It holds one new page or persona, all the variants of one stage, or a shared piece**, and the clock time, inside the five minutes, at which to stop and return what there is.
- **It says what the reader should understand or manage**, never the user's words as a label, the surfaces touched, the screen sizes the round judges, where the prototype lives and what the user approved, asked for or answered in chat.
- **Two agents check the pages opened**, on trial: one what can sway the verdict, within five minutes of their opening, the other the rest, with no clock time.
- **Ideas are joined once every variant is tried**, in a new one, on trial by adding the others' parts to a copy of the one the user chose.

Review a diff of instructions by this file; an agent reviews one of the product's code by it:

{{review}}

A plan finding joins the open points.

## Judgement

**Until the user has judged a design, have every view on its merits, recommendations included, kept in `rounds`, telling them only that it is there**: agreement after reading is no evidence. Tell them at once each fault its agents report, with what becomes of it.

Ask at most three questions, those the next build rests on most, in one message, each with the default work proceeds on; others join the open points with theirs. Candidates:

- the end of a comment stopping mid-sentence;
- how far and closely they tried it, where in doubt;
- the verdict on each page looked at closely that no comment judges: silence is no verdict, though corrections of layout and wording alone suggest acceptance;
- the reason of any verdict given without one, and what a rejected page leaves to keep.

On trial:

- For a fault named without its cause, the default is a variant per likely cause, sharing every other fix.
- Ask no verdict on a page only passed through: it stays in the open points until a prototype following the changes before it brings it back; log whether it is judged then.

## Improving

**Log at once** as a `pending` lesson what the round cost, repeated or left undone.

**By the round's end**, read what slowed it in `pnpm metalbrain friction list --since <its start>`, and have the costliest fixable cause fixed. With the next round's prompt, tell briefly the time from each Send to its last answer and from the last to that prompt, second tries, the shared pieces, scale steps and column layouts the round added to the design system and removed from it, and what you opened yourself against your context's limit, kept in `rounds` with each fault that reached the user.

**Route** each lesson: one that would hold in a project selling something else, on another stack, goes to protomatic, told without the project; any other to §Findings, its fix to a builder. Split one that is both.

For protomatic's, at the wrap-up, dispatch one `writer` in its checkout with each lesson and its evidence, to log them in the recipe under its `.ai/design/` and bring this skill to what that log then supports. Both change toward a better way of working without further consent. Follow this file:

{{foreign-checkouts}}

Review and commit its work, then run `pnpm metalbrain sync` in the project. The next round's prompt carries each lesson it will meet that the skill, as installed, lacks.
