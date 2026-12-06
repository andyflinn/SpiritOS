# spirit/testicle/jobStream/test/script.js

The tests of spirit/testicle/jobStream/script.js (goal/G49.55): the jobs of a node as its stream carries them, which job get no longer does (goal/G49.52). A stand-in node of the test's own streams a snapshot of two jobs and one update.

- The module loads and hands out jobsOf and jobOf.
- A stand-in node that streams a snapshot of two jobs and then an update of one comes up.
- jobsOf asks spirit.subscribe as a reader and answers every job of the snapshot.
- A job the stream then updated holds the update merged into it: its data and its app.
- A job the snapshot holds with its data keeps it, and a job nobody streamed answers null.
- A base that answers nothing gives no jobs, not a throw.
