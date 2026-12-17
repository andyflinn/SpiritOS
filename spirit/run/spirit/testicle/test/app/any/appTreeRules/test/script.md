# appTreeRules: what an app's own tree holds

The spec of `../script.js`, a rule module of the app general test (goal/G49.30). Andy: "so we need general rules for app
branches", "they are new general rules", and why: "how else can apps ever ship separately???? from separate repos??".

- An intrinsic app holds no `type/` folder, and no element but its face, `element/script.js`. A folder of the old format, its
  `<name>.json` beside `element.js`, is no app, and nothing of it is judged (goal/G49.38). Its other scripts, a server, an engine, a client, its interface, are not judged here (goal/G49.36, Q1: rule 1 limits elements and
  types only).
- `spirit/type/` is the intrinsic type tree (goal/G49.36; Andy: *"a type that even multiple non-intrinsic apps share has still no
  business in the intrinsic type tree"*): a type of it named by non-intrinsic apps alone, one or several, is a red row where it
  stands; one the trunk or an intrinsic app names, beside any other, keeps the rule, and so does one named by nobody. Another type of
  `spirit/type/` naming it is the trunk naming it (an intrinsic verb's request type names its members' types); a type naming
  itself is no user of itself. Where
  non-intrinsic apps keep a type they share, and how many copies, is theirs.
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
