# The pollution rules module

Its test is `./script.js`; the module is `../script.js`, one of the general rule modules, split by topic: a new standard is a new folder, not a longer file.

Its test plants a tiny script that breaks a rule and one that keeps it, so a module that passes everything is red.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `node`, own `false` (its node check loads the script in the tree of the node its runner hands it; it starts none).
- **Nothing on the global object or on process but spirit**, in a browser, in node and in run://. On the provided node, `spirit/testicle/run/node/script.js` runs this module alone, handed that node's tree as its run, as testicle hands one (`SPIRIT_MOUNT_BASE`, `SPIRIT_MOUNT_RUN`); the scripts are planted in that tree through the planter, which puts it back at the suite's end. Two planted node scripts in `spirit/zzglobal/`: `leaky.js`, which assigns `global.zzLeaked`, and `clean.js`, which hands out its value through `module.exports` alone. Handed `leaky.js`, *"loaded in a node, it adds nothing to the global object or to process but spirit"* is red, under that script; handed `clean.js`, green. Every new name counts, however it was put there: the check does not keep only the names the script's text assigns with `global.x =` or `globalThis.x =`, and page scripts are loaded in a node too. Three more planted scripts are red the same way: `assigned.js`, which puts its name with `Object.assign(globalThis, ...)`; `late.js`, which puts it in a timer after it loaded; `paged.js`, a page script (it names `window` and has no `module.exports`).
- **No temp path of its own**: nothing but spirit/tempFolder builds a temp path. A planted `spirit/zzglobal/ownTemp.js` calls the system temp folder itself. Handed it, *"it builds no temp path of its own: its temp folder comes from spirit/tempFolder/script.js"* is red, under that script; handed `clean.js`, green.
