# spirit/app/cognitive/job/identifyDocStaleness/client/script.js — its own test

The client of the first cognitive job app knows nothing of its own (goal/G49.58, step 5): it keeps no rows and translates nothing; what its runs did goes out on the app's job. Owed by the rule *"every production script has its own test"* (goal/G47.1, box v72). It runs in a window of its own beside the real `spirit/client/script.js`.

- It stands at `spirit.app.cognitive.job.identifyDocStaleness.client`, where the loader puts an app's `client/script.js`.
- It writes nothing: once it has loaded and a job of the app has come on the stream, its store holds no row.

## What its test must try to break

A client that keeps a job's rows; a client at no path.
