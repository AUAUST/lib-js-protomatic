# The layer: handle, bar and menus

What the layer shows and how it answers, settled on a trial page, [menus.html](trials/menus.html), tried by the user on 2026-12-28. The trial shows the behavior and its timing, never code to reuse. Where both differ, this file holds.

## Compass

Protomatic is invisible until called, and one gesture away when called: a person judging a page leaves a precise remark in seconds, by mouse alone or by keyboard. A project gets what it needs shown by declaring it, drawing none of it.

## Handle and bar

- **At rest, only a handle shows**, just large enough to be grabbed, dragged where it hides nothing, its place kept. A click opens the bar beside it; it shows when picking is on.
  - Premise: the layer lies over a real page, and must work without a keyboard.
- **`Alt+Space` opens the bar with Pick under the pointer, and closes it.** The handle does not move.
- **The bar holds Pick, Send and "⋯"**, plus an action its project marks as primary. Send always shows, with its count, disabled when nothing waits. All else lies under "⋯": comments and their list, whole page, page controls, remarks on Protomatic, turning off.
  - Premise: Interscript's bar had grown to seven items; Send is wanted at hand.
- **What needs attention shows without opening**: an unreachable server or unsaved comments mark the handle.
  - Premise: these statuses stood in the bar, now closed at rest.
- **Turning off hides everything, handle and marks included**, until `Alt+Space` or a reload of the page.
  - Premise: a reload is the way back without a keyboard. Provisional: the trial has `Alt+Space` alone.

- **While picking, a screen that can be touched shows a row of the arrows, Pick and Cancel**; elsewhere the marked handle alone, a click on it cancelling.
  - Premise: a finger has neither hover, wheel nor arrow keys to choose depth by.
- **The outcome of a Send is told beside the bar**, which stays open until it is read.

## Menus

- **One menu component serves the bar and the element**, each a row whose entries open nested menus. No mark tells an entry has children: hovering shows it at once.
- **A menu opens and switches on hover without delay**; only a mouse moving across, towards the open menu, keeps it, for about 120 ms. Moving along a menu chooses in it.
- **What a click opened stays once the mouse left, until a press outside, Escape, or another entry of its menu hovered**; what hovering opened closes shortly after the mouse leaves.
  - Premise: the trial the user approved switches on hover whatever opened the menu.
- **Every entry can be clicked, and reached by the arrows, Enter and Escape**; touch gets targets of 44 px. Nested menus are denser than the two rows.

## Element menu

- **Picking an element opens Comment, Good and Bad, Comment under the pointer.** Choosing depth while picking stays as it is: arrows, or Alt and the wheel.
- **An element already commented on opens the same menu**, acting on its comment; its mark opens the comment itself.
  - Premise: one gesture gives one result, and adding a reaction to it stays as quick.
- **Comment** opens every field, the element's reactions included; its children, Confident, Unsure and Later, open that field alone.
- **Good and Bad** nest their subjects, then their points. An entry clicked adds the reaction at its level, the menu staying open; a deeper choice replaces it, so one path adds one reaction.
- **A reaction may hold a text of its own**, which the pencil at the right of each entry opens. The reports print it with its reaction.
  - Premise: a reaction alone often leaves nothing to act on.
- **The rows of reactions above the fields, and their digit shortcuts, go.**

## Tags of one's own

- **Every nested menu of Comment, Good and Bad ends in "Other…"**, where a name typed adds a subject, a point, or a kind of comment beside Confident, Unsure and Later. It is offered again in that project from then on.
- **The server answers the names to offer again**, from its counts.
  - Premise: they then outlive a cleared browser and serve each browser of the project.
- **The panel shows a kind of one's own only on a comment holding it, or once its entry is chosen**, though Comment opens every other field.
  - Premise: names are kept for good, so showing all would lengthen every panel at each name typed.
- **The designer receives it as any other reaction or comment**, nothing telling it apart.
- **Protomatic receives, at each Send, the tags used with their counts, those of one's own marked as such**, by the way remarks on the tool already take, and `protomatic remarks` prints them, with the default tags never used.
  - Premise: unused defaults are then trimmed, and names typed often become defaults.
- **The server counts them itself, from the comments a Send brings, each comment once**, into the folder of the remarks; which are one's own, and which defaults were never used, is told by comparing with the default tags.
  - Premise: the server already holds the comments, so the page has nothing more to send, or to lose.
- **Only the tag travels**: never the comment's text, the page or the element.
  - Premise: what a project's comments hold stays in that project.

## Next: what a project declares

After the menus, on which it depends:

- **Personas**: each a name and a story. Protomatic owns the switcher, the story's card and Restart, and tells the page which was chosen; the page applies it.
  - Premise: only the project knows what a persona changes. Proposed to the user, unanswered.
- **Actions**: a label and what it does, under "⋯" unless marked primary.
