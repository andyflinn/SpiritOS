# The title rules module

Its test is `./script.js`; the module is `../script.js`.

Its test plants a tiny script that breaks a rule and one that keeps it, so a module that passes everything is red.

## Requirements

- It hands out `{ appliesTo, resource, own, forbids, checks }`: resource `none`, own `false`.
- The planted run is a git tree, since the module reads its suites from git.
- On it, a suite whose titles are plain strings keeps *"every title is one plain string, nothing built into it"*; a suite with a title built at run time is red on it.

## Its contract

### titleRules

A general test beside `spirit/script.js` (`./TEST_SYSTEM.md`): it judges the suites under spirit/ and below. Its test
is itself: it reads suites planted in memory before it judges any real one.

Every test's title is a plain string; it is steady, with no count, value, path or number built into it; and it is unique within its suite. Run on a folder, it judges that folder's suites alone. It writes no title itself and changes no other suite. A title is what failed when a test is red, and the key a test is kept by: a test's key is its title, nothing else, so a title that changes from run to run is a new test each run.

It runs in the runner of the resource none, with every other module of that resource:

    node spirit/testicle/run/none/script.js spirit/app/desk          every suite under that folder
    node spirit/testicle/run/none/script.js spirit/app/desk/server/script.js  that production file's own suite
    node spirit/testicle/run/none/script.js spirit/client/test/script.js      that suite
    node spirit/testicle/run/none/script.js                          every suite of the tree

#### What it reads

- A suite is a `.js` file in a folder named `test`, not one of `spirit/test/`'s tools (`testReport.js`, `testModule.js`,
  `headLessChrome.js`) and not in a vendored folder.
- A test is one call to the reporter, `test.run(title, severity, body, opts)`: one call per test, every test with a title unique within its suite and its severity. Its title is the first argument, its severity the second, a number literal from 0.0 to 1.0. It names no time limit: the reporter gives each check its own, from its best time.
- The old ways of saying a check are a helper `ok` of the suite's own, `test.check`, `test.fail` and
  `test.reportSuccessFailureCount`: no suite keeps a helper of its own that hands the reporter a title on a pass and other words on a fail.
- It is read from the code, comments left out, and the suite is never run. Words inside a string (a planted suite, a page
  script sent to Chrome) are never taken for checks; a comma inside a condition, a call or a regular expression never
  splits a call's arguments.
- Plain is one string literal: quoted, or a template with no `${}`. Anything joined, computed or named is built: a value
  can change in it between runs.

#### Requirements

- It reads planted suites correctly: it finds every test, and none in a comment; a quoted string and a plain template are
  plain; a joined string, a template with `${}` and a bare name are built; commas inside a body or a regular expression
  do not split arguments; a title said twice is found; a severity that is no number from 0.0 to 1.0, and every old way of saying a check are found.
- Every suite says its tests through `test.run`, and no suite keeps an old way of saying a check.
- Every test gives its severity, a number from 0.0 to 1.0.
- The suites it is asked for are judged, and there are suites and checks to judge.
- Every title is one plain string, nothing built into it.
- No suite says one title twice.
- Its own titles name no file and no count: which suites and how many are its failure details, never its titles.

#### What its test must try to break

- A title built from a count, a path, a value or a variable.
- Two checks of one suite under the same words.
- A reading that takes a comment, a string or a helper's definition for a check, or splits a condition at a comma.

It is green on itself.
