---
"@auaust/protomatic": patch
---

- Add judging from a phone: the README tells how one on the same network opens a development server
- Add a dashed frame around the neighbours the arrows reach while picking, on each element selected by touch on a phone, and once an arrow key moved the selection elsewhere
- Change the touch buttons of picking to Pick, Cancel, `+` for the element inside, `−` for the one around, `←` and `→`, those leading nowhere disabled; on a phone, they float at the bottom in place of the handle
- Change the bar on a phone to open without the keyboard, its field turning it into a sheet right above the keyboard once tapped, the page dimmed
- Fix a first tap picking an element at once, and the bar opening its keyboard, in browsers whose click does not tell a finger from a mouse
- Fix the panel of a comment standing behind the keyboard of a phone
- Fix a tap on an element left by an arrow picking the neighbour selected since
