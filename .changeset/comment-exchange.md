---
"@auaust/protomatic": minor
---

- Change! the form comments are saved in, `entries` replacing `confident`, `unsure`, `remember`, `code`, `kinds` and `reactions` in `comments.json`: those saved before are still read, while 0.1.1 reads the new ones as empty
  Migrate:
  1. Upgrade every checkout sharing a folder of comments together, then restart its development server
  2. Read `entries` in each script of yours reading `comments.json`
  3. Add `removed.json` to the `.gitignore` of each folder of comments
- Add replying to an answer in the panel of its comment: the reply goes with the next Send, is reported as what the comment asks now, and can be changed until answered
- Add Keep and Drop to the panel of a comment answered `done`: it keeps a quieter mark until you press one or reply, and leaves the marks then; one done before the upgrade asks nothing
- Add what was said before to the panel of a comment and to the reports, each answer that held a note and each reply, in order
- Add Review to the bar, with the count of comments to answer or judge, and a dot on the handle while some wait for you; questions are counted under "⋯" too, whatever their variant or page
- Change picking an element whose comment asks you something to open that comment for your reply, instead of starting a new one
- Change the panel of a comment to one field under a log of all that was said: what a text means is chosen under the field, a press on a text of the log changes it, and the log alone scrolls
- Change Done, at the foot of the panel, to Close while nothing is written, then Save, or Reply once answered
- Add "Add another" beside Save or Reply once something is written: it saves that and begins the next comment on the same element, the panel staying open
- Change what the page tells of comments not saved or sent: whether the server was not reached, did not answer or refused, and whether the browser or that page alone keeps them
- Change Delete in the panel to a bin that asks once more, and to delete the answers of the comment with it
- Change Comment in the menu of an element to open the panel at once, its kinds of text being chosen there
- Add names more precise than a point, to any depth, in the menus and the panel, with Top, Right, Bottom and Left under Too close and Too far
- Change the list of comments to group them by whose turn it is, those settled folded and those not showing no longer first, each telling the last thing said, its page or its variant
- Fix the list of comments closing only from the bar: its × and a press outside close it
- Fix the panel of a comment losing its field, caret, place or blank comment as the page reloads
- Fix each keystroke in a comment slowing down with the comments and elements of the page
- Fix an older copy of a comment, left in a page or in the browser, replacing newer words or bringing back a deleted comment
- Change `DELETE comments/<id>` to send when the comment was deleted, as `{ changed }`; a deletion 0.1.1 left unsaved in the browser is not carried out
