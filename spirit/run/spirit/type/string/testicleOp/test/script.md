# spirit/type/string/testicleOp/script.js

The op of testicle's three table verbs, script, suite and testicle (goal/G49.36, box v11): an options type with exactly the
words those verbs take, get, set and search, by the precedent of agent's providerOp (Andy: *"box it according to
\"precedent\""*), so no verb advertises a word it refuses. Testicle's server writes the rows from the tree, so no caller adds
or deletes one. Its test: `./script.js`.

## What its test judges

It exists and loads; its `OPTIONS` are get, set and search and nothing else; `isValid` true for each; an error for add and
delete, for an empty string, for GET and for a word of none of them; an error for 5, true and a list.
