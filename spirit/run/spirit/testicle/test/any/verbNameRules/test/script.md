# The verb name rules module

goal/G49.69 (box v41). Its test is `./script.js`; the module is `../script.js`, run by `spirit/testicle/run/none/script.js`.

The box: "a verb name is a spirit.type.string.route ... A verb name that is not a word is split into words at each capital and each dash and lower-cased (runAll becomes run.all, bring-back becomes bring.back, DEBUG becomes debug); the file of the verb is renamed the same way"; "every field that holds a verb name is typed spirit.type.string.route, and spirit.type.string.verbName is deleted"; "the owner field of the bundle verbs holds a route, not a word".

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- A verb file is a `.json` file outside any test, state or vendored folder whose `request` is an object. Any other json is not judged. Given a file it judges that file; given none, every verb file of the tree.
- Test one, *every verb file is named by a route: each step of its name, split at the dots, is a word, a to z*: red for runAll, bring-back, DEBUG, runLimit.get and lab1; green for run.all and add. On the tree as it stands it is red.
- Test two, *every folder on the way down to a verb file is a word, a to z*: red for a verb file under a folder with a capital (cognitiveJob, introSpector), at any depth; green for folders of words. The box: "every folder and every name on the way down to a verb ... is a word".
- Test three, given no file only, *every app folder and every job folder is a word, a to z*: a folder directly under spirit/app, and a folder directly under any folder named job, outside test, state and vendored folders and lab. Red for introSpector, cognitiveJob, joinStepsJob and the like. The box: "every app or job id named as a route is a word".
- Test four, *no verb file types its owner argument as a word: an owner is a route*: red for an owner typed as the word type, optional or not; green for the route type; other arguments (name, type) are not judged. On the tree as it stands it is red (the bundle verbs).
- Test five, given no file only, *the verb name type is gone, its folder and every tracked file naming its path*: red while the folder of the retired type stands or any tracked file names its path; the module and its test build that path from parts, so neither names it whole.

## What its test must try to break

Planted verb files: a capital, a dash, all capitals, a capital in one step of a dotted name, a digit (each red), a clean dotted name and a plain one (green); a json with no request and a file under a test folder (not judged); an owner as a word (red), optional (red), as a route (green), a word named name or type (green); the retired type's folder planted (red) and removed (green).

## A verbs list names verb files of exactly that spelling (goal/G49.69, after 405636286)

The slip: a verb file was renamed from `DEBUG.json` to `debug.json` and the code list `verbs: ['DEBUG', ...]` of `spirit/server/app/verbs/script.js` still said `DEBUG`; it loaded on a machine that does not tell capitals apart and threw on Linux. Andy: *"ASSERT THAT SHIT!"*

- *every verb a verbs list of a script names is a verb file of exactly that spelling, capitals included*: every `script.js` outside test, state and vendored folders that holds a `verbs: [ ... ]` list of names is a row; red when a name has no `<name>.json` beside it of exactly that spelling. The spelling is read from the names the folder lists, which keep their capitals on every machine, so a case slip is red on Windows too. Judged only when no file is handed.
- Its test plants lists whose files are all there (green); a list with DEBUG beside debug.json (red); a name with no file (red); a list with debug beside DEBUG.json (red); and the real tree is green.

## Every branch is reached by folders that are words (goal/G49.69, Andy after 81361f119)

Andy: *"THAT's a fucking general test. every fucking branch is reached via lowercase, word-formatted folder names from spirit to branch, including the branch folder."*

- *every branch is reached by folders that are words, from spirit down to and including the branch folder*: a branch is a folder holding a `script.js` and a `client/script.js` (outside test, state and vendored folders); each is a row; red when any step of its path, `spirit` and the branch folder itself included, is no word (a to z). A folder below a branch is not judged. Judged only when no file is handed.
- Its test plants branches in words (green); a branch folder with a capital (red); a capital on the way down (red); a capital deep down a job folder (red) and the same in lower case (green); a folder with a script.js and no client script (no branch, not judged); a camel-case folder below a branch (left alone); and the real tree is green.
