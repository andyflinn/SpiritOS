# spirit/type/object/thinking/test/script.js

The tests of spirit/type/object/thinking/script.js (goal/G49.54, box v9): a chat's thinking, `{effort?, budget?}`, each member given or left out, judged by the one argument check, spirit.checkArgs. Which effort names a provider holds is its plugin's, not this type's.

- The script exists and loads, with the members effort and budget.
- Its defaultValue passes the check; `{}`, `{effort}`, `{budget}` and both pass.
- An effort is an effort name (spirit/type/string/effortName, goal/G49.70): extraHigh passes, as off and on do; one that is no effort name (1, extra-high) and a budget that is no whole number are refused, naming them.
- A member the type does not name is refused; what is no object is refused.
