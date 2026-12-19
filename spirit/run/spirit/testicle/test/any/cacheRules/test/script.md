# cacheRules

goal/G49.75, the box: "The spirit object is the one place a loaded script is kept, each at its own path; no script keeps loaded scripts itself, an element holds nothing." Its check: "cacheRules: no script keeps loaded scripts by path in an object of its own, under any name; red on planted ones."

## Requirements

- It hands out { appliesTo, resource none, own false, forbids, checks, keeps }.
- appliesTo says yes to every production script and no to spirit/script.js (the spirit object), to a file under a test folder and to a vendored file.
- Given a script, one check: red when the script stores a requireScript answer in an object of its own under the path it asked for, whatever the object, the variable or the function is called:
  - the answer itself stored under its path (`kept[p] = requireScript(p)`, a literal path the same);
  - a variable holding the answer stored under its path, or the value its `.then` hands over (the old keepAnswer);
  - the value a `.then` on requireScript hands over stored under its path (`Promise.resolve(requireScript(p)).then(function (b) { KEPT[p] = b; })`).
- An object keyed by path that holds anything but a loaded script (rows, times) is green; a script asking requireScript at each use is green.
- Comments are not read; strings are.

## What its test must try to break

A rule that only knows the name ANSWER or keepAnswer; a rule that misses the store inside a `.then`; a rule that turns every object keyed by path red.
