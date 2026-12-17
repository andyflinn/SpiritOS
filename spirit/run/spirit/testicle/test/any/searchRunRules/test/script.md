# The search run rules module

goal/G49.61, box v10 (Andy, 2026-12-09: *"every fucking search must return the fullest bucket possible, VERY SIMPLE"*). Its test is `./script.js`; the module is `../script.js`.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `node`, own `false`. It uses the node its runner hands it and starts none: it turns its search apps on there (`spirit.app.active`), waits until they answer, and plants one row for each search, once per node (goal/G49.70, Andy: *"all general tests broswer or node or none, MUST rely only on the browser and the node provided."*).
- On a planted run with a stand-in node: searches that answer the same count with and without words keep *"every search answers as many rows for words that fit nothing as for no words"*; one that answers fewer rows with words is red on it.
- A search the node refuses, or that has no row, is red on *"every search was judged"*: never green on nothing (Andy, G41.28). Searches that all answer rows keep both rules.

## What its test must try to break

A search that drops rows for words while the rule counts only the no-words answer; a refusal read as a judged search.
- A search verb is a verb file whose reply type has `items` and `more` and whose request type has `text` or `q`, both read through their types (goal/G49.70: every request and every reply is one spirit type); the planted verbs name real types, `textAsk` and `grantPage`.
