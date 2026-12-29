# spirit/app/testicle/job/headlessbrowser/script.js — its own test

The one browser of a test run: `spirit.app.testicle.job.headlessbrowser`, intrinsic and internal, no node verb. `headLessChrome` starts no Chrome; only the owner of a run starts this job (testicle's world, the browser runner, the classifier), and every test opens tabs in it through `providedPage`; no function provides more browsers.

- The suite starts and kills no Chrome. Every check runs on the run's one browser, handed in SPIRIT_CHROME_PORT; without it the checks are red. That the job starts a browser is proven by every run, which starts its one browser through this job, and by the survival row 'the run browser survives it'.
- `isUp()` is false until the first page is asked for. Handed a Chrome, `ensure()` answers its port and pid 0, starts none, and `stop()` leaves it up.
- `newPage()` answers a page of that browser with `send(method, params)` and `close()`; each page is a context of its own (what one stores for an origin another does not see); closing one leaves the browser and the other pages up.
- The browser keeps no page it has left: a kept page holds its event stream open, and with six connections to a host at most
  every sixth page would wait, one script in six red on 'it loads' after 20 s.
- The browser is ended when testicle ends, and no other place starts a chrome, nor sweeps leftover ones: that is the rule modules' and the engine's test, not this one's.
- Needs the run's browser; without it, the tests are red, not skipped.
