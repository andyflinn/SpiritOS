# appTreeRules: what an app's own tree holds

The spec of `../script.js`, a rule module of the app general test (goal/G49.30). Andy: "so we need general rules for app
branches", "they are new general rules", and why: "how else can apps ever ship separately???? from separate repos??".

- An intrinsic app holds no `type/` folder, and no script but its face: `element/script.js`, or `element.js` while it is of
  the old format. Every other script of it is a red row of its own. Its tests are not judged.
- A type of `spirit/type/` that one app alone names, and nothing outside that app, is that app's own: it belongs in that app's
  `type/` folder, and it is a red row of its own where it stands. A type named by two apps, by the trunk, or by nobody keeps
  the rule.
- Every app holds its `AGENTS.md`, and it is not empty (goal/G49.31, Q2: *"Must every app hold an AGENTS.md, judged by a
  general red?"*; Andy: *"all, yes."*). What it says is the app's own; an app lacking one, or holding an empty one, is a red
  row of its own.

`./script.js` plants a git tree of its own with apps and types that keep each rule and ones that break it, and reads each
file's verdict under each title.
