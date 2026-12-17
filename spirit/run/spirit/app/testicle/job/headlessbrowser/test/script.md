# spirit/app/testicle/job/headlessbrowser/script.js — its own test

The one browser of a test run (goal/G49.60, issue 12): `spirit.app.testicle.job.headlessbrowser`, intrinsic and internal, no node verb. `headLessChrome` starts no Chrome; only the owner of a run starts this job (testicle's world, the browser runner, the classifier), and every test opens tabs in it through `providedPage` (goal/G49.70, Andy: *"take out functions that could provide more browsers"*).

- `isUp()` is false until the first page is asked for. `ensure()` starts the one browser lazily and answers `{port, pid}` of its DevTools port; asked twice at once, or again later, it answers the same browser.
- `newPage()` answers a page of that browser with `send(method, params)` and `close()`; each page is a context of its own (what one stores for an origin another does not see); closing one leaves the browser and the other pages up.
- The browser keeps no page it has left (goal/G49.70): Chrome kept them with their event streams open, and with six connections to a
  host at most every sixth page waited, so one script in six was red on 'it loads' after 20 s.
- A browser that died is started again by the next `ensure`, on a new port. `stop()` ends the browser and every process of it.
- The browser is ended when testicle ends, and every other place that starts a chrome, with the leftover sweep, goes: that is the rule modules' and the engine's test, not this one's.
- Needs a Chrome on the machine; with none, the tests are red, not skipped.
- The names are this test's suggestion.
