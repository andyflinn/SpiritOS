# spirit/console/script.js

The console's one door from a system shell: `node spirit/console/script.js` is the only way in from a system shell, and the
console enters the loop when no arguments are given. The console is core; its parts are `./console/command.js`, the command processor, and
`./console/loop.js`, the interactive loop. Its test: `./console.js`.

## What it does

- With no words it enters the loop (`./console/loop.js`), which shows the prompt `spirit: ` at the root.
- With words it hands them to the command processor (`./console/command.js`) once, and ends.
- There is no card: the console offers navigation only.

## What its test judges

On a scratch node of its own, the console of that node's tree run there: with no words it stays running and shows
`spirit: `, and a line typed there (`path app`) moves the stored path; with words (`path agent`) it does them once and ends,
the stored path then `app.agent`; `card` prints no card.
