# appTreeRules: what an app's own tree holds

The spec of `../script.js`, a rule module of the app general test (goal/G49.30). Andy: "so we need general rules for app
branches", "they are new general rules", and why: "how else can apps ever ship separately???? from separate repos??".

- An intrinsic app holds no `type/` folder, and no script but its face: `element/script.js`, or `element.js` while it is of
  the old format. Every other script of it is a red row of its own. Its tests are not judged.
- A type of `spirit/type/` that one app alone names, and nothing outside that app, is that app's own: it belongs in that app's
  `type/` folder, and it is a red row of its own where it stands. A type named by two apps, by the trunk, or by nobody keeps
  the rule.
- An app that is no branch holds no `AGENTS.md` and no `<verb>.json` (goal/G49.31; Andy: *"every BRANCH must hold AGENTS.md
  and <verb>.json files, apps like job are NOT branches and won't hold those files"*). A branch is what `spirit.isBranchPath`
  says, or an old one with its `api.js`; its `AGENTS.md` is judged by branchRules. Each app breaking it is a red row of its own.

`./script.js` plants a git tree of its own with apps and types that keep each rule and ones that break it, and reads each
file's verdict under each title.
- An element of `spirit/element/` that one non-intrinsic app alone names belongs in that app's `element/` folder, and is a red
  row where it stands; an element is its folder, all its parts (goal/G49.33; Andy: *"non intrinsic app may use intrinsic elements and types, but must keep their own types
  in <app>/type/ and their own elements in <app>/element/"*).
- The type rule and the element rule spare an intrinsic app: it holds no `type/` folder and no element but its face, so a type or
  an element of its alone stays where it is.
