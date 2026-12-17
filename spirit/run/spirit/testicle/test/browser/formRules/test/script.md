# The form rules module

goal/G49.48. Its test is `./script.js`; the module is `../script.js`, a rule module of the resource browser.

Andy: *"all, in agent, those codeMirror items, they don't report \"saved\" and don't save when left...."*, *"wsl, is
there any way that kind of practice can be checked with a test and flagged as failure?"*, *"all, you can even tell if a
form or a group of inputs has a \"send\" button"*, *"wsl, write that test. i want utmost discipline in our code."*

## Requirements

It judges each app's own face, `spirit/app/<name>/element/script.js`, mounted on the node its runner hands it (the classifier's node, or the browser runner's shared node), in a tab of the one shared Chrome; it starts no node of its own (goal/G49.70, Andy: *"a fucking element-test fucking starting a fucking node?????"*); handed none, its one test, the world, is red. It knows no form by
name: it presses the app's tools, its Add buttons and the first row of each list, and works on every field it finds.

- Every field typed into reaches the node: saved when it is left, or sent by the button beside it with its group. A send
  refused before it leaves, said and with all that was given kept, counts as no fault. A search's own box is not judged.
- A save or a send replaces no field on screen.
- While a field left is saved, the cursor and the typing stay in the next field.
- A field left after typing, which saves when left, shows its old value again on the next drawn frame; the new value comes only with the node's data (goal/G49.70, Andy: *"you enter a value into a field, make sure it reverts to its old value right after you leave the field"*, *"...if it has an onChange handler"*, *"... or an onLeave handler"*, *"yes. no waits for server in field and form rules."*). Its old value is what it held when the rules first saw it. A field that reverted counts as handed to the node even before its save leaves the page.
- An app that shows no field is judged by no test: nothing is counted green.

## What its test must try to break

A module that passes a form drawn anew, a field nobody saves or a dead button; a module that faults a good form; a form
behind Add or behind a row never reached.

- No wait on a clock and none on the node (goal/G49.70, Andy: *"why wait for anything???"*, *"no waits for server in field and form rules"*): after typing it waits until the field holds what was typed (a page condition); after leaving a field, pressing a button, a tool, Add or a row, it looks two drawn frames later; a save counts when the page sent it. No check waits for an answer from the node; the refused-save checks, which needed one, are gone.

- No node answers anything (goal/G49.70, Andy: *"replace the common request code(function) at the beginning of the test"*, *"just pretend there is a server"*): before the walk the rules set the page's one door, spirit's transport, to a stand-in that records each call and answers it at once with what it was given, and a call posted through fetch (a body with a call) the same way, never sent; the node only served the files. A call let through reached the node: the walk once wrote its typed words into the provided node's data, the agent app's label among them. The data arriving from a server is pretended by the page rules' probe, which writes into what an element watches and needs its redraw.
