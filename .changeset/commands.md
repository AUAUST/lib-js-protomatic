---
"@auaust/protomatic": patch
---

- Add `--try` to `protomatic browser open` and `attach`, trying the comments, variants, personas and actions of a page on its author's server, what is written staying in that page and never sent
- Add `protomatic reload`, reloading every open page and waiting up to 10 s for each to be back
- Add `--proof` to `protomatic answer --state done`, telling that an edit is a proof to write cleanly once kept, and `protomatic proofs`, listing those left and failing while there is any
- Add `--code` to `protomatic answer --state passed-on`, telling that only text for the code is left, which ends no `wait --passed-on`
- Change `protomatic check` to measure each comment on whichever open page shows it, one behind a password included, after reloading those an edit left stale; what is being written in the layer is kept
- Change `protomatic wait --passed-on` to end once the Send is answered whole, with all it passed on in one report, or after a minute when nobody took it, naming the comments unanswered
- Change `protomatic wait --passed-on` to print a comment again only once its author changed it, no longer each time it is passed on
- Change `protomatic answer` to print too which comments stay open, their author having written since
- Change the reports to tell which comments are kept or dropped, as what each asks now, and to print `later:` in place of `remember:`
- Change `protomatic check` to tell when the server has no address of its own, as one run inside another program
- Change `protomatic check` to tell a network the machine left, and a sandbox forbidding the connection, with what to do
- Fix `protomatic check` not reaching a development server bound to one host, such as a network address
- Fix `protomatic check` not finding a development server moved to another address since the last Send: opening a page of it is enough
- Fix `protomatic check` and `protomatic step` taking a password page at the address of a step for that step
- Fix `Written` naming a test or a data file for an element a component draws
- Change `Written`, on a page loading 250 files or more, to search the other files the server ran too: it finds an element written past the 250th, and may name a place of another page
