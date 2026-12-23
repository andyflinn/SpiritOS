# spirit/app/testicle/job/headlessbrowser/script.js — its own test

The one browser of a test run (goal/G49.60, issue 12): `spirit.app.testicle.job.headlessbrowser`, intrinsic and internal, no node verb. `headLessChrome` starts no Chrome; only the owner of a run starts this job (testicle's world, the browser runner, the classifier), and every test opens tabs in it through `providedPage` (goal/G49.70, Andy: *"take out functions that could provide more browsers"*).

- The suite starts and kills no Chrome (goal/G49.75; Andy, 2026-12-23: *"THERE IS ABSOLUTELY NO REASON FOR A SUITE TO START OR KILL ANY CHROME"*). Every check runs on the run's one browser, handed in SPIRIT_CHROME_PORT; without it the checks are red. That the job starts a browser is proven by every run, which starts its one browser through this job, and by the survival row 'the run browser survives it'.
- `isUp()` is false until the first page is asked for. Handed a Chrome, `ensure()` answers its port and pid 0, starts none, and `stop()` leaves it up.
- `newPage()` answers a page of that browser with `send(method, params)` and `close()`; each page is a context of its own (what one stores for an origin another does not see); closing one leaves the browser and the other pages up.
- The browser keeps no page it has left (goal/G49.70): Chrome kept them with their event streams open, and with six connections to a
  host at most every sixth page waited, so one script in six was red on 'it loads' after 20 s.
- The browser is ended when testicle ends, and every other place that starts a chrome, with the leftover sweep, goes: that is the rule modules' and the engine's test, not this one's.
- Needs the run's browser; without it, the tests are red, not skipped.
- The names are this test's suggestion.
