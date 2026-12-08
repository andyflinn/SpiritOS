# The verb-id rules module

goal/G49.58. Its test is `./script.js`; the module is `../script.js`, run by `spirit/testicle/run/none/script.js`.

Andy, 2026-12-08 21:13: *"WHAT THE FUCK, AN APP ID IS A MOTHERFUCKING SPIRIT-PATH YOU FUCKING MORONS!"* The box (v44, 5c): an app id, a branch id and a type are spirit paths; a verb file never declares one as a 32-byte word; a general test asserts it; the grant and bundle-entry verbs and anything the test finds are fixed.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- `checks(scriptPath, tools)` says one test, *"no verb file declares an app id, a branch id or an api path as a 32-byte word"*: given a verb file, that file; given none, every verb file of the tree.
- A verb file is a `.json` file outside any `test` folder (and outside state and vendored folders) whose `request` names its arguments, each a type path (a trailing `?` makes it optional). Any other json is not judged.
- An argument named `app`, `branch` or `path` is an id, and its type must not be `spirit/type/string/word/script.js`, optional or not. A word named anything else (`type`, `name`, `owner`, `command`) is not judged.
- On the tree as it stands it is red where a verb file does: the grant and bundle-entry verbs (path), the subscribe verbs (branch).

### What its test must try to break

Planted verb files: path, branch and app as a word are red, an optional word too; the path type is green; words named type, name, owner or command green; a json with no request green; a file under a test folder not judged; none handed, red for the whole planted tree.
