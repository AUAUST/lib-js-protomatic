# The layer: handle, bar and menus

What the layer shows and how it answers, settled on a trial page, [menus.html](trials/menus.html), tried by the user on 2026-12-28. The trial shows the behavior and its timing, never code to reuse. Where both differ, this file holds.

## Compass

Protomatic is invisible until called, and one gesture away when called: a person judging a page leaves a precise remark in seconds, by mouse alone or by keyboard. A project gets what it needs shown by declaring it, drawing none of it.

## Handle and bar

- **At rest, only a handle shows**, just large enough to be grabbed, dragged where it hides nothing, its place kept. A click opens the bar beside it; it shows when picking is on.
  - Premise: the layer lies over a real page, and must work without a keyboard.
- **`Alt+Space` opens the bar with Pick under the pointer, and closes it.** The handle does not move.
- **A text field stands under the row, focused unless the bar was opened by touch.** Empty, it leaves `Enter` and the arrows to the row; `Cmd` or `Ctrl` and `Enter`, or Pick, picks the element of the text in it, and Page puts it on the whole page. Once picked, Confident, Unsure, Later, Code, the kinds of one's own, then Good and Bad show, Confident focused; leaving them keeps the text as Confident, and leaving earlier keeps it in the field, across a reload.
  - Premise: a thought met while looking is typed at once, then attached by the gestures already known. Provisional until the author used it in a round: overturned if the field slows a plain Pick.
- **Good and Bad, chosen for a text already written, hold it**, their subjects and points as in the element menu; the choice made places it and closes the menu, the text standing nowhere else in the comment.
  - Premise: writing first became the usual way, leaving the reactions hardly reached; a reaction may hold a text of its own, printed with it.
  - Without the pencil, the text being written; by touch, a first tap opens the subjects or points and a second one chooses, as a finger has no hover and choosing closes.
- **While its element is picked, the first words of the text stand before the name of the element**, and stay as its kind is chosen; once placed, a ✓ before them shows there about a second, then fades. A plain Pick shows neither.
  - Premise: it is then clear that a pick places something, and that it did. The look alone is provisional until the author has tried it.
- **The page is not told that its focus went to the layer**, until another of its elements takes it.
  - Premise: a menu of the page closing on it would vanish before it is picked.
- **The bar holds Pick, Page, Send and "⋯"**, in that order, Review standing after Send while something awaits the author, an action its project marks as primary standing before "⋯", as does the variant shown, by name, where the page declares some. Page comments on the whole page, as its tooltip tells. Send always shows, with its count, disabled when nothing waits. All else lies under "⋯": comments and their list, page controls, remarks on Protomatic, turning off.
  - Premise: Interscript's bar had grown to seven items; picking, commenting on the page and sending are the three fast paths.
- **"Review", with its count, shows only while a question or something to keep or drop awaits the author**, wherever it stands, and opens the list there; the handle bears a dot for it, beside the place of a variant.
  - Premise: the author asked for an obvious "come check that" area, and judging what was done is a path as frequent as the three the bar holds. Provisional until a round from a phone: overturned if it crowds the bar or goes unused.
- **What needs attention shows without opening**: an unreachable server or unsaved comments mark the handle.
  - Premise: these statuses stood in the bar, now closed at rest.
- **A question an agent asks is counted under "⋯" wherever its comment stands**, on another variant, a deleted one or another page, until its author answers it or it is closed. The list holds these first, among what awaits the author. The other counts follow the variant shown.
  - Premise: a question unseen is never answered, and a comment on a variant not shown has no mark to tell it.
- **The list groups comments by whose turn it is**: For you, questions then what is to keep or drop; To send, drafts and choices not sent included; Sent, not done; then Settled, folded.
  - Premise: these are what the author looks for, where headings by place hid them.
- **An entry tells its place only when it is not the page shown**: its page, its variant, that variant gone, or its element not showing.
  - Premise: the same facts stay, without ten headings.
- **The text of the list is neutral, and only a sign is colored, the one its mark bears on the page.**
  - Premise: red everywhere read as discarded, and list and page then say one thing one way.
- **The list closes by its ×, or a press outside the layer.**
  - Premise: as the card of a persona, it has no foot to close by.
- **While the page is pinched, the layer stands in the part of it seen**, enlarged with the page, and goes back to its place once the pinch ends. A page zooming its root element leaves the layer at its usual size.
  - Premise: scaled back, the layer would have other coordinates than the page it points at.
- **Turning off hides everything, handle and marks included**, until `Alt+Space` or a reload of the page.
  - Premise: a reload is the way back without a keyboard. Provisional: the trial has `Alt+Space` alone.

- **While picking, a screen that can be touched shows a row of the arrows, Pick and Cancel**; elsewhere the marked handle alone, a click on it cancelling.
  - Premise: a finger has neither hover, wheel nor arrow keys to choose depth by.
- **The outcome of a Send is told beside the bar**, which stays open until it is read.

## Look

Tuned by the user on a live trial page on 2027-01-02, towards [liquidglassdesign.com](https://liquidglassdesign.com). `page/interface/look` holds its values.

- **Every surface is neutral glass the page shows through**, denser where it is read than where it is acted on, both clear enough to tell what lies behind and blurred enough to read on.
  - Premise: the layer must recede over any page, whatever its colors. The user liked the feel of the clearest glass tried, and read better on the most frosted.
- **The glass follows the color scheme of the system, never what lies behind it**; its words, colored ones included, are dark or light enough to read over a page of the opposite tone.
  - Premise: seen light over a dark section and dark over a light one, text stays readable, the glass only greyer.
- **Buttons joined in one pill, as in the row shown while picking by touch, share one rim around it**, only a hairline between them.
  - Premise: without the rim, the user saw these pills fall out of the look.
- **The edge of the glass does not bend the page behind it.**
  - Premise: only Chromium can draw it, and the author judges in Safari.
- **A count is a badge of its own, in glass, centred on the top right corner of its button**, which has a faint fill, and is read out after the button's name.
  - Premise: a number in the label reads as part of its name; a solid badge clashed with the glass, and needs a corner to sit on.
- **What awaits the author is yellow, never brown**: the badge of Review, the dot of the handle, the sign of a question. The badge is pale yellow in light; in dark, only its digit and rim are yellow.
  - Premise: clear yellow glass turns brown over dark, so the pale one is dense and the dark one neutral.
- **An element being picked is drawn by a white and dark double line.**
  - Premise: orange vanished on orange artwork, and one of both tones shows on any.
- **A field written in has a stronger fill and no focus ring.**
  - Premise: the field of the bar is focused as it opens, so the ring stood there permanently.
- **Buttons have two sizes, by role, for touch and mouse alike**: 34px high in the bar, 30px everywhere else, the meanings included, with one text size, padding, fill and rim. A row of a list, nested menus and the log included, is no button and keeps its own.
  - Premise: the eye needs less than the finger. Decided by the user: "Fewer buttons. Build it in: smaller buttons, one Save/Close, a bin, no pencils, Keep and Drop joined", answering "Which look should I build into the layer: Fewer buttons, Same buttons slimmer, or Fewer with changes?"
- **By touch, a button is pressed over 44px of height, beyond what is drawn**, no two areas overlapping: where a screen can be touched, rows of buttons keep 14px between them and a row pressed is 44px high; elsewhere they stand 6px apart.
  - Premise: the finger needs the room, the eye does not, and by mouse it only lengthens the panel.
- **The bar keeps 5px at its edge and between buttons, 4px between buttons and field**; by touch, wrapped rows of buttons keep more, for the area pressed.
  - Premise: the rim of the glass visually takes space. The 4px is provisional: the user has not seen it.
- **Who asks their system for less transparency or more contrast gets opaque surfaces.**

## Menus

- **One menu component serves the bar and the element**, each a row whose entries open nested menus. No mark tells an entry has children: hovering shows it at once.
- **A menu opens and switches on hover without delay**; only a mouse moving across, towards the open menu, keeps it, for about 120 ms. Moving along a menu chooses in it.
- **What a click opened stays once the mouse left, until a press outside, Escape, or another entry of its menu hovered**; what hovering opened closes shortly after the mouse leaves.
  - Premise: the trial the user approved switches on hover whatever opened the menu.
- **Every entry can be clicked, and reached by the arrows, Enter and Escape**; by touch, the rows of nested menus are 44px high. By mouse, nested menus are denser than the two rows.

## Element menu

- **Picking an element opens Comment, Good and Bad, Comment under the pointer.** Choosing depth while picking stays as it is: arrows, or Alt and the wheel.
- **On a phone, picking opens the panel at once, in place of the menu**, its meanings unfolded and a new text ready, the one written in the bar already in it as Confident. The keyboard opens only where nothing is said yet.
  - Premise: every meaning is then chosen in one place, where nested menus cover one another and placing a text in them takes double taps. A reaction without words costs a tap more. With the text written, only a meaning or the foot remains, which a keyboard would crowd.
- **An element already commented on opens the same menu**, acting on its comment; its mark opens the comment itself.
  - Premise: one gesture gives one result, and adding a reaction to it stays as quick.
- **Comment** opens the panel, and has no children.
  - Premise: the meaning is chosen in the panel, beside the text it is given to.
- **Code is the text for what must change in the code of the product**, no matter of looks: data, content, behavior, structure, tooling.
  - Premise: it is mostly noticed about an element, beside a point of design, so it is a text of the comment and no remark; and a kind of one's own reaches the designer as any other, so none could be routed.
- **A comment asking nothing now but its Code text is passed on at its Send, waking nobody**, and stays among the open ones; one also holding a point of design stays open and is reported.
  - Premise: nothing is built from it while the page is judged, and the session shaping the work after the round reads these comments itself; told as passed on, a mixed one would lose its point of design.
- **Good and Bad** nest as deep as names exist, subjects and points first; past a point, a level opens only where names exist. The sides, Top, Right, Bottom and Left, stand under Too close and Too far of Bad › Spacing.
  - Premise: the meaning decides the depth, and an empty level would cost a tap more by touch.
- An entry clicked adds the reaction at its level, the menu staying open; a deeper choice replaces it, so one path adds one reaction.
- **A reaction may hold a text of its own**, which the pencil at the right of each entry opens. The reports print it with its reaction.
  - Premise: a reaction alone often leaves nothing to act on.

## Panel

- **One field writes an entry of any meaning, under a log of all that was said**, entries, replies and answers in order. The panel never lengthens with the number of meanings.
  - Premise: a field per meaning fills the screen of a phone, and the aim is only to attach a meaning to a text.
- **The meanings are one row of options under the field, one level at a time**, the way back first, each level ending in "Other…", and scrolling past two lines. Any level is a complete meaning, Confident unless another is chosen; a reaction without words counts.
  - Premise: the height then holds at any depth. A press opens the next level, where the arrows only choose, `Enter` opening it.
- **A press on an entry of the log puts it back in the field**, what stood there being kept first; it keeps its place, and Remove takes it out. An answered reply is fixed. No pencil tells it: the line itself is the button, for keys and screen readers too.
  - Premise: a pencil on each line only repeated what the line does. Those of Good and Bad stay, opening a text a press on their entry does not.
- **Once answered, the field and its button read Reply, right under the last message**, the meanings staying its options; Later and Code stay entries of the comment.
  - Premise: Reply tells what a text responds to, a meaning what it says; listed together, they mix two questions.
- **The title, with Delete, and the foot, with the field, then Keep, Drop and the button closing the panel on one row, stay; only the log scrolls**, its end staying in view as its height changes.
  - Premise: closing, judging and ending are then reachable whatever the length, and the last message shows with the keyboard open.
- **Where the keyboard leaves the last message too little room, the meanings fold while typing** into the one chosen, beside the name of the field; a press on it opens them until the next letter.
  - Premise: at 393×695 they take half of the foot, and what is answered must stay readable.
- **Keep and Drop are one joined pill, the one standing in full ink.**
  - Premise: they are the two answers to one question.
- **Keep or Drop on what was done closes the panel, as the foot does, the words in the field going with it**; the one that stands, pressed again from the list, is taken back, the panel staying.
  - Premise: a choice ends what there was to do in the panel, where taking one back leaves the comment to judge.
- **One button, at the foot, closes the panel, as Escape does, and never discards**: Close while nothing is written, then Save, or Reply once answered.
  - Premise: × and Save did the same, and peeking must cost no decision.
- **The panel stands over the handle.**
  - Premise: the handle took presses on the one button closing it.
- **Delete is a quiet bin, its name read out**, and its confirmation has the tones of Bad.
  - Premise: it is rare, and stands where the eye starts.
- **Delete asks once more, for every pointer, Cancel standing where the first press was**, and tells when answers go too and when a proof stays in the code. Escape then only cancels.
  - Premise: comments were lost to a fast second tap, and deletion is rare, so a mouse loses nothing noticeable.
- **On a phone, a comment holding something opens without the keyboard**, its meanings folded, unless one of its entries was chosen, or written in before a reload.
  - Premise: the keyboard covers half of what one came to read.

## Across a reload

- **The panel open stays as its author left it**: the same comment, even with nothing written yet, the same entry being written, its meaning and the place, the focus in the field, at the same caret or selection. It opens without waiting for the server, whose answer replaces only an older text.
  - Premise: agents reload the page while its author writes, and a word must stay under the heading it was meant for.
- **The bar, its menus, the list and picking close.**
  - Premise: none of them puts a word under a wrong heading.

## Tags of one's own

- **Every nested menu of Good and Bad, and every level of the panel, ends in "Other…"**, where a name typed adds a subject, a point, one more precise, or a kind of comment beside Confident, Unsure, Later and Code. It is offered again in that project from then on.
- **The server answers the names to offer again**, from its counts.
  - Premise: they then outlive a cleared browser and serve each browser of the project.
- **The panel offers each kind of one's own in the row of the meanings.**
  - Premise: the row scrolls past two lines, so names kept for good lengthen nothing.
- **The designer receives it as any other reaction or comment**, nothing telling it apart.
- **Protomatic receives, at each Send, the tags used with their counts, those of one's own marked as such**, by the way remarks on the tool already take, and `protomatic remarks` prints them, with the default tags never used.
  - Premise: unused defaults are then trimmed, and names typed often become defaults.
- **The server counts them itself, from the comments a Send brings, each comment once**, into the folder of the remarks; which are one's own, and which defaults were never used, is told by comparing with the default tags.
  - Premise: the server already holds the comments, so the page has nothing more to send, or to lose.
- **Only the tag travels**: never the comment's text, the page or the element.
  - Premise: what a project's comments hold stays in that project.

## What a project declares

- **Personas are switched under "⋯"**, the entry naming the one played; an action goes there too, unless marked primary.
  - Premise: the bar holds only what is wanted at hand.
- **Variants are switched from the bar, or by `Alt+1` to `Alt+9` with the bar closed too**, `Alt+0` showing the one before, `Alt` and the right or left arrow the next or previous one, going round; in a text field they type or move the caret, an empty one, as that of the bar, leaving the arrows. The bar names the one shown, its menu tells the principle of each, each a true link.
  - Premise: comparing two takes one gesture, and going through them in turn needs no place to remember. With fewer than two variants, the browser keeps the arrows.
- **The handle tells the place of the variant shown, at its usual size**, and nothing else of it is drawn over the page, a switch by key included.
  - Premise: a bar drawn by a project covered the page being judged. The keys and the place alone are provisional until a round compares variants by them: overturned if the author loses track of which is shown.
- **Keep and Drop, last in the menu of the variants, give the one shown its verdict**, each variant told with its own; the pencil opens its texts, none required. Pressed again, it is taken back. It is a comment, waiting for Send, which reaches the session.
  - Premise: a stage is narrowed by picking several, so keeping one drops no other, and one without a verdict is told as such. Provisional until a round closes a stage: overturned if the author still gives the choice in text or in chat.
- **No mark tells that a part must be kept**: a comment on the part says so.
  - Premise: no part dropped out once each stage listed what it keeps.
- **A switch keeps the scroll and what is being written**, a panel open staying so, across a reload too.
  - Premise: the same place is what is compared.
- **A comment shows on the variant it was left on alone**, those on the whole page included. The marks, the count and Page follow the variant shown, questions to the author aside; opening a comment from the list shows its variant first.
  - Premise: the author judged it as part of that variant.
- **A container may name its variant**, over the one its page shows.
  - Premise: an overview draws several at once.
- **A comment whose variant is gone stays in the list**, which tells so, and opens there.
  - Premise: its answer would otherwise never be seen. Where no variant is declared, comments stand as on any page.
- **The persona's card shows from the start**, with the story and Restart. Its author can move it and close it, which a reload keeps.
  - Premise: a page judged as someone needs their story read first. With a mouse, provisional: no person has tried it on a page yet.
- **On a phone, the first press or scroll on the page closes that card**, and reaches the page as if no card stood there. One made while picking, or in a frame of the page, closes it too: to its author, it is a press on the page. Choosing a persona, or showing the story from "⋯", opens it again until the next one; Restart is under "⋯" meanwhile.
  - Premise: the card takes most of a phone's width, and hid the total a round asked its author to judge. The story is read before the page is used. At the top the card would hide the header instead, and a strip kept for Restart the bottom, where totals stand.
- **Nothing shows of what is not declared.**
