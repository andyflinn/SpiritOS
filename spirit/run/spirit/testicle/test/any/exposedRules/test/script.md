# The exposed-names rules module

Andy: *"can it not be asserted that no module may reach past 'exposed' functions in other modules?"*; *"it is obvious the exposed function may reach into their own non-exposed functions. cw box it. wsl assert it."* (goal/G49.75)

- It hands out `{ appliesTo, resource, own, forbids, checks }`, resource `none`, own `false`, and the three parts it judges with, `usesOf`, `namesIn` and `judgeFile`. It applies to every `.js` file.
- *"no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it"*: a script is red when it uses, on a script it loads, a name that script does not expose.
- A loaded script is a `requireScript` answer with a written full path: the answer itself, a `const` declared once and never assigned again that holds it, or the names a destructuring takes from it. A variable holding what a call on a loaded script answered holds no loaded script. `spirit.<path>.<name>` is judged as `requireScript('spirit/<path>/script.js').<name>`, the longest path that is a script on disc; a name on the spirit object with no script under it is judged against `spirit/script.js`. A variable set to the spirit object counts as the spirit object.
- Only the first name after the loaded script is judged. `then` on a variable holding an answer is the check whether the answer is still a pending load, and is not judged.
- A computed name (`M[k]`) on a loaded script is red; on a script's own table it is free. A script reaches its own functions freely, and a use of its own path is not judged.
- Only the code is read: what a string holds, a planted script among it, is not judged.
- What a script exposes is what testicle files for it, read by the branch call `exposed.get` on the node the rule runs with: the first name after the script's own path in each entry. A script testicle filed nothing for, or filed for an older text of it (`stale`), cannot be judged, so a script using it is red.
- Handed a script, it judges that script; handed none, every `.js` file under `spirit/` on disc, the vendored folders, state folders and testicle's stand-in folder left out.
- The test plants scripts in a temp folder, judges them against a stand-in filing, and judges two planted scripts through testicle's filing of `spirit/time` on the node.
