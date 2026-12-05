# spirit/app/agent/answer/script.js — its own test

What the agent app reads out of an answer (goal/G49.49), in one place for its model table, its job runs and its chat
pane. It asks nothing itself. Its test: `./script.js`.

## What its test judges

It hands out `onNode`, `whyOf`, `within`, `loadedIn`, `saidBy`, `wordsOf` and `atTokenLimit`, each judged by what it answers: a call told
apart by its status; why a call was refused; a wait that ends; what a provider's list says of a model; the provider's own
words; the answer's words, or why there are none; whether a token limit stopped it.

## What its test must try to break

A late answer taken for one in time; a model said not loaded that goes anyway; no list taken for an empty one; an answer
with no words answered as empty.
