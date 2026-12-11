# spirit/app/testicle/job/publishData/client/script.js — its own test

What a client knows of publishData: nothing of its own (goal/G49.32, box v7: a cgi app's `client/script.js` is *"a branch with no
reads"*; what its runs did goes out on its app's job). It runs in a window of its own beside the real `spirit/client/script.js`;
in node it comes with its branch's interface, `spirit/app/testicle/job/publishData/script.js`, the one script that requires it.

- It stands at `spirit.app.testicle.job.publishData.client`, where the loader puts a new app's `client/script.js` (goal/G49.23, box v22 Part 1).
- It keeps nothing: no `keep`, `status`, `watch` or `branch`.
- Its branch hands out an empty object: no read, kept or watched, in its code.
- It writes nothing: once it has loaded and a job of the app has come on the stream, `<node>/spirit.app.testicle.job.publishData` holds nothing.
- In node, requiring `spirit/app/testicle/job/publishData/script.js` brings it, and it stands at `spirit.app.testicle.job.publishData.client`.

## What its test must try to break

A store kept in it; a translator that keeps a job's rows; its reads at an old `.data` place.
