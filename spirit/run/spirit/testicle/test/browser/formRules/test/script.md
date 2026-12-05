# The form rules module

goal/G49.48. Its test is `./script.js`; the module is `../script.js`, a rule module of the resource browser.

Andy: *"all, in agent, those codeMirror items, they don't report \"saved\" and don't save when left...."*, *"wsl, is
there any way that kind of practice can be checked with a test and flagged as failure?"*, *"all, you can even tell if a
form or a group of inputs has a \"send\" button"*, *"wsl, write that test. i want utmost discipline in our code."*

## Requirements

It judges each app's own face, `spirit/app/<name>/element/script.js`, mounted on a node of its own. It knows no form by
name: it presses the app's tools, its Add buttons and the first row of each list, and works on every field it finds.

- Every field typed into reaches the node: saved when it is left, or sent by the button beside it with its group. A send
  refused before it leaves, said and with all that was given kept, counts as no fault. A search's own box is not judged.
- A save or a send replaces no field on screen.
- While a field left is saved, the cursor and the typing stay in the next field.
- What a refused save or send was given stays on screen.
- An app that shows no field is judged by no test: nothing is counted green.

## What its test must try to break

A module that passes a form drawn anew, a field nobody saves or a dead button; a module that faults a good form; a form
behind Add or behind a row never reached.
