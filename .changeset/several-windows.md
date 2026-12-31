---
"@auaust/protomatic": patch
---

- Add the open pages of one server acting as one: picking starts and ends in all, `Send` in any first saves what each holds, and a comment saved in one shows in the others
- Add the name of the page that could not save, or stopped answering, to what the bar tells of a `Send`
- Change a comment opened in one page to close where another has it open, going on with its last words
- Fix an older copy of a comment, left in a page or in the browser, replacing newer words or bringing back a deleted comment
- Change `DELETE` of a comment to take when it was deleted; a deletion an earlier version kept unsaved in the browser is not read any more
- Change the bar to close in one page as it opens in another
- Add an entry under "⋯" hiding the handle at rest, for all pages of the site in this browser, where the pointer is not touch alone
- Add `removed.json` to the comment folder, keeping when each comment was deleted: list it in a `.gitignore` the server wrote there before
