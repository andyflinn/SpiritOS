# spirit/app/testicle/job/analyze/script.js — its own test

THE ANALYSIS OF ONE RED, A TOOL SCRIPT (goal/G49.6, box v15; Andy: "analyze, the verb goes, and analyze becomes a tool
script at spirit/app/testicle/job/analyze/script.js", "analyze is a developer tool and maybe can be invoked directly by
agents, so no waiting for or interrupting the server"). The box: "its checks are its own suite ... run on a copied
database". A scratch run root holds a planted testicle.db; the script is started in it, as an agent starts it in its own
node's tree, handed a red or none, and what it prints is judged against the box's own words.

## What it judges

- the tool script spirit/app/testicle/job/analyze/script.js is there
- a scratch run root holds a planted testicle.db, and the tool is started in it with no red
- it prints one JSON object on stdout and nothing else there
- its keys come in the box order: said, red, lastGreen, blame, suspects, fixFirst, sameTestElsewhere, flaky, contradicts, world, unknown
- handed none, it analyzes the most severe red: it holds on x.js, severity 0.6
- the red itself carries its reason and when it ran
- its last green is the one at T0, which had another script hash
- what to fix first is the setup check of the same run alone, never the script's other red
- the same test red on 25 other scripts is listed 5, with 20 counted as left out
- z.js, sharing a file with the red and taking turns twice, contradicts it; w.js, green once, and u.js, sharing nothing, do not
- the red, whose script hash changed, is not flaky
- what it does not know is a list of plain sentences
- said is plain words, the same both times the same red is analyzed
- x.js's red, its script changed and its own test not, is blamed on the script
- q.js's red, its own test changed and its script not, is blamed on the test
- r.js's red, neither changed and d.js it requires changed after the green, is blamed on a script it requires, d.js named
- h.js's red, in a run that hung, is not in this test, ahead of its changed script hash
- n.js's red, never green, has no suspects though it requires d.js
- handed x.js's red by its id alone, it analyzes that red
- c1.js's red, red with c2.js and c3.js within a second, is not in this test: one run red on all
- e1.js's red, red with e2.js and e3.js 5 s apart, is no one run: blamed on its changed script
- started while testicle.db is held by a write for 2 s, it waits and answers, never failing on a lock
- handed f.js's red row, it analyzes that one, and finds it flaky: green and red with the same hashes
- with --all, the same test on other scripts is listed whole: 25
- on a testicle.db with nothing red it answers { red: null } and exits 0
- with no testicle.db it says why on stderr, prints nothing on stdout, and exits 1
- handed a red that is not in testicle.db it says why on stderr and exits 1
- it leaves testicle.db as it found it
