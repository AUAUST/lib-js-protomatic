# Rounds inside the project, and a live loop

## Decisions

- **A design round lives in the project it designs**: its prototypes, comments, findings and facts are files that project tracks. No repository apart, for Interscript either. Decided by the user: "an iteration should live within the project that uses protomatic; a secondary repo as the canonical pattern can't work."
- Interscript's design repository is to be brought into its shop, and the pattern to leave the designer skill, the README and every default. Decided by the user: "we need to fix it. It's an anti-pattern".

- **A project holds its rounds in one linted environment of its own**, a prototype a folder, its comments beside it, both tracked; no product code may import it, and no prototype another one. Deleted once judged and built, git keeping it. On the product's own pages no prototype exists. Premise: round 26 of Interscript loads files of five earlier rounds, so none could go.
- **Tracked: prototypes, `comments.json`, the answers, `tool/tags.json`, which holds the project's own names. Ignored: `sources.json`, `sent.json`, `reported.json`**, by a `.gitignore` the store writes in the folder. Premise: these three are the state of one machine and one session.
- **No path of the machine in `comments.json`** (BL-92d31a), and **the project names what is private on its pages** (BL-8bb5a5): selectors whose text is never read, address parameters never kept, left out before saving and told in the report. Premise: comments enter a project's history. Both come before the pattern is recommended.

## The live loop

Basis: `.ai/reports/live-loop-analyser.md`, on 33 Sends and 109 comments of rounds 22 to 26.

- **One small standing agent receives each Send, edits and answers in the page; the main session sleeps until a comment is passed on or the user writes.** Premise: a Send took 8 minutes at the median, about 4 of them the relay between agents; a smaller agent under the same relay shortens only the middle.
  - Set aside: the session itself on a small model, kept as the fallback, as larger redesigns lose who knows the subject; an agent started by Protomatic from the page, as a page starting one on the machine is a security question of its own.
- **The line is what an edit reaches, never the kind of the comment.** Premise: Confident and Unsure hold the same share of local changes, 41%.
  - By Protomatic, at the Send: a good reaction alone is acknowledged; "Floating" is passed on; Later alone is kept.
  - By the live agent, passed on when it cannot state the change as one sentence with one result, or the change moves a step's layout, adds a pattern, contradicts a settled look or a rule of the business, or needs a rule, token or logic other surfaces share.
  - A check it cannot mend in one try: undone and passed on.
- **The live agent runs on Sonnet 5.6. Provisional**, until it has served one real round. Premise: over ten past comments, one run each, judged on diffs alone, it answered the five quick ones in 19 to 32 s, where Haiku 5.5 answered one and half-answered another, no faster. Its one miss drew a sign its author had suggested. Haiku, about 30 times cheaper, is worth a second trial only if the price matters.
- **Its instructions start from the draft and the corrected wordings of `.ai/reports/live-loop-trial-analyser.md`**: an element a shared rule draws may be overridden for itself; the size or spacing of one element is no layout.
- **An agent is woken by the end of its own background command**, 3 to 4 s after it, twice in a row. Tried on 2026-12-29 under Claude Code's desktop app, on `sleep`, not yet on `wait`; the notice omits the command's output, which the agent reads from its file.
  - Each turn the agent ends while waiting also wakes the session that started it, with a notice holding nothing of what was done: the session does not sleep through a Send, it spends one empty turn on it. What is passed on must therefore reach it by the agent's message or `wait`, never by that notice.
- **Each comment is edited and answered before the next**, its change undone on its own.
- **A comment is open, taken, done, passed on or awaiting the author**, each with a short note and its time, replacing handled or not (BL-97b34a). An element whose comment is passed on or awaits an answer takes a new one.
- **`protomatic answer <folder> <id>` sets a state and its note**; the page shows both on the mark and in the list at once, told by a stream of the layer's own address. Premise: pages with no build have no client of Vite's.
- **`wait` can end on what is passed on alone**, for the session.
