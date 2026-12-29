# The form rules module

Its test is `./script.js`; the module is `../script.js`, a rule module of the resource browser.

A field must save when it is left, or be sent by a send button of its form or group of inputs, and report it; a practice that breaks this is flagged as a failure.

## Requirements

It judges each app's own face, `spirit/app/<name>/element/script.js`, mounted on the node its runner hands it (the classifier's node, or the browser runner's shared node), in a tab of the one shared Chrome; it starts no node of its own; handed none, its one test, the world, is red. It knows no form by
name: it presses the app's tools, its Add buttons and the first row of each list, and works on every field it finds.

- Every field typed into reaches the node: saved when it is left, or sent by the button beside it with its group. A send
  refused before it leaves, said and with all that was given kept, counts as no fault. A search's own box is not judged.
- A save or a send replaces no field on screen.
- While a field left is saved, the cursor and the typing stay in the next field.
- A field left after typing, which saves when left (it has an onChange or an onLeave handler), shows its old value again on the next drawn frame; the new value comes only with the node's data. Its old value is what it held when the rules first saw it. A field that reverted counts as handed to the node even before its save leaves the page.
- An app that shows no field is judged by no test: nothing is counted green.

## What its test must try to break

A module that passes a form drawn anew, a field nobody saves or a dead button; a module that faults a good form; a form
behind Add or behind a row never reached.

- No wait on a clock and none on the node: after typing it waits until the field holds what was typed (a page condition); after leaving a field, pressing a button, a tool, Add or a row, it looks two drawn frames later; a save counts when the page sent it. No check waits for an answer from the node.

- No node answers anything: before the walk the rules set the page's one door, spirit's transport, to a stand-in that records each call and answers it at once with what it was given, and a call posted through fetch (a body with a call) the same way, never sent; the node only serves the files. A call let through would reach the node and write into its data. The data arriving from a server is pretended by the page rules' probe, which writes into what an element watches and needs its redraw.
