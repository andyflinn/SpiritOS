# The one-name rule module

Its test is `./script.js`; the module is `../script.js`. No function has two names, so no rule written for a function's name can be dodged by another name: a rule written for a function's name must see every use of it, so a function is handed out under the name it is declared with.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`, resource `none`, own `false`, and `aliasesIn(src)`: every place the source hands out a function it declares (`function <name>(`) under another name, as `<new> = <declared>` for a member set to it, or `<new>: <declared>` for an entry of `module.exports = { ... }`; strings and comments are not read.
- It applies to every `.js` of the tree, tests too, and not to vendored code.
- One title on the script handed: *"it hands out every function under the name it is declared with"*, green when `aliasesIn` finds nothing.
- Planted: a script handing out `create` and `sort` under their own names is green; one exporting `makeIt` as `create` is red, the alias named; one setting `requireScript` to `requireOne` is red; an alias written inside a string, and a member set to a value that is no declared function, keep the rule.
