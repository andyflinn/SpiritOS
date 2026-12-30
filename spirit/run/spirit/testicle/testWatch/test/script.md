# spirit/testicle/testWatch/script.js

The test side's one watch over a check's timers, a page's errors and a page's loads of test files, the same code in the suite's node process and in every page a test opens. The product never loads it.

## Requirements

- It hands out `inNode(root)`, `pageSource()`, `pageRead(since)` and `LIMIT_MS`, 100.
- Installed on a root (the suite's global object in node, the window in a page), it wraps the root's setTimeout once: a timer of LIMIT_MS or more, given a function, is kept when it fires, with its ms, the time it fired and the stack that set it; a shorter timer, or one given no function, is passed through untouched. It keeps the last 500.
- Its record sits under `Symbol.for('spirit.testWatch')` on the root, so it adds no name to the object it watches. Installed again on the same root, it answers the watch already there and wraps nothing more.
- In a page (a root with a document and a fetch), it also keeps every uncaught error and unhandled rejection the window hears, with its time and its text, and every fetch of a file whose path holds a test folder, with its time, its path in the run and the stack that asked; every fetch still goes through untouched. In node it watches neither: the reporter hears node's throws itself, and sees node's loads through its require watch. Each list keeps the last 500.
- `inNode(root)` installs it in the calling process and answers the watch, whose `timers(since)` answers every kept timer that fired at or after that time.
- `pageSource()` is the same install as a script a page runs before its first script; headLessChrome puts it into every page it opens in a test run. `pageRead(since, what)` is the expression that answers, as JSON, what that page's watch kept from that time on: its timers, or with `what` 'errors' or 'loads' those; an empty list in a page without it.
- The reporter installs it in its suite's process, and after each check asks every page of the provided Chrome for its timers; a timer that fired during the check, set by test code (a file of a test folder or of spirit/testicle, or code the test ran in the page), turns that script's no-sleep row red, in node and in a page alike.

## What its test must try to break

- A timer under the limit kept, or one at the limit missed; a timer read from after it fired answered.
- A page error or a test-file fetch missed, another fetch kept, or a fetch not passed on; node made to watch fetches.
- A second install wrapping the timer twice, or the watch leaving a name on the object it watches.
