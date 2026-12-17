# The hash field rules module

goal/G49.69. Its test is `./script.js`; the module is `../script.js`.

The box (v77): *"a field is a hash when its name holds hash, in any case, in a verb file or a type member; each is spirit.type.string.hex, whatever its type is today"*; Andy: *"ANY MOTHERFUCKING HASH IS FUCKING hex type. EVERY FUCKING SINGLE ONE ON THE WHOLE MOTHERFUCKING TREE"*.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- *every hash field of a verb file, request or reply, is typed spirit.type.string.hex*: every verb file (a json with a request or a reply, outside test and state folders and vendored folders) that holds a field whose name holds hash, in any case, is a row; red when one such field is typed otherwise than hex, optional (`?`) or not. A verb with no hash field is no row; with no row at all the test is not judged, which is red.
- *every hash member of a type is typed spirit.type.string.hex*: every `script.js` under a folder named type that holds a `members` entry whose name holds hash is a row; red when one such member is typed otherwise.
- Its test plants verb files and type files: hex green (request, reply, optional); word and fileContent red; one hex field beside a second typed otherwise red; HASH in capitals red; a verb with no hash field, a json that is no verb file and a file in a test folder not judged; the same for types; a clean planted tree green.
- A verb file's request or reply that names a type, its path, the way every verb file names its request since every request is one spirit type, is judged by that type's members: a hash member typed hex keeps the rule, one typed anything else is red.
