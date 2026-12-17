# spirit/element/introSpector/script.js, see what a party lets you call

Its test is `./script.js`. The box (goal/G43.29, v3): *"Each works exactly as the old one"*, *"the old apps' code moves there"*. Written from reading the old `shell/introSpector/introSpector.js` (Andy, of it: *"this all happens because i want to SEE"*).

`spirit.required.introSpector.create(container)`, mounted alone in a box of a real Chrome on a scratch node's face page, the party self. The branch and the verb are picked by setting each half's value and saying change, as a pick in its dropdown does.

## Requirements

- One line: the party, self (this node) until a pick, and the branch and verb selector; the form says choose a branch; the reply is a CodeMirror view. Self's tree is this node's.
- A branch chosen, the form says choose a verb; `spirit.job.search` chosen, a field for each key of its request and a call button; call asks it of self and shows the reply, written out as `JSON.stringify(answer, null, 2)`.
- destroy empties its container; the page throws nothing.

## What its test must try to break

- JSON that does not parse, in a field of the JSON type (`spirit/type/string/json`) of a verb of this node: the reply says `<field> is not JSON`, and nothing is called. A request names each field by its type path, so the JSON field is found by that type, not by an object prototype (gone since the types).

- A verb whose request is one type (goal/G49.70) draws its form from that type's members, read through spirit.requireScript.
