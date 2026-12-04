# spirit/job/server/script.js — its own test

The spirit.job branch's node work (goal/G49.25, Q5; Andy: *"WHY THE FUCK WOULD IT NOT???"* to *"Does a branch's node work live
at spirit/<branch>/server/script.js, handing its verbs' answers to the scan"*): `verbs(node)`, an answer `{ handler }` for
each verb of `spirit/job/script.js`, over the node's job table; the same on a relay, which is a node (goal/G49.37). Owed since the rule *"every production script
has its own test"* (goal/G47.1, box v72). The verbs are read from the branch's script; what each answer does is judged on a
scratch node, at its one door, against the verb's own description, `spirit/job/<verb>.json`. The jobs asked of are the node's
own, read from its search; the app it would start is read from the app search.

## Requirements

- `spirit.requireScript` of its path hands back `{ verbs }` and nothing else.
- On a node, `verbs(node)` hands an answer for each verb `spirit/job/script.js` declares and for no other, each with its handler, a function, and no request or reply of its own: those are its `<verb>.json`'s, which the node sets (goal/G49.42, the
  one place); on a relay (`spirit.IS_RELAY`) the same answers.
- **search** (`search.json`): with no q the node's jobs, a bounded list keyed by each job's id, each labelled
  `id (status)` as get answers them (a job has no type, goal/G43.20); with q, the job it names first.
- **get** (`get.json`): `{ ok, key, job }`, the job with its id, kind, status, createdAt, updatedAt, log and data, no type; an id no
  job has is 404.
- **create** (`create.json`): refused 403 not-a-process for another program and for a script that is no app's own, 403
  process-not-included (naming the app) for a cgi app's own script, no app running as a job of its own since goal/G49.32, and 400 for args that are no JSON list of strings.
- **cancel** (`cancel.json`): a running permanent job answers the job, its status stopped; an id no job has is 404.
- **delete** (`delete.json`): a job that has not ended is refused 404 and stays; an id no job has is 404; a job that has ended
  answers 204 with no body, and get then refuses it 404.

## What its test must try to break

- A verb of the branch with no answer, or an answer for a verb the branch does not declare; on a relay, an answer missing or one more than on a node.
- An answer that does not do what its description says; a process started that is no app's own.

## Known

- No job is started by create here: no app runs as a job of its own (goal/G49.32).
