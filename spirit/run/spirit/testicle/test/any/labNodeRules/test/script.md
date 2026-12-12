# spirit/testicle/test/any/labNodeRules/test/script.js

The test of the rule module `labNodeRules` (goal/G49.60, issue 13: the lab is testicle's alone).

- It hands out appliesTo, resource none, own false, forbids and checks.
- Planted git trees, each judged by the rule's title: a script outside the lab module (`spirit/testicle/labNodes` and `spirit/app/testicle/lab`) that joins the folders `lab` and `node`, or writes `lab/node`, is red; the lab module and its own test may name them; a tree where only the lab module does keeps the rule.
- Starting a node into a lab folder follows from the same: no script outside the lab module has the folder to start it in.
