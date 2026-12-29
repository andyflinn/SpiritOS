# words.js, testicle's words in one place

goal/G47.1. The formatting of testicle's status messages is shared code, never diverging separate copies. Its test is `./script.js`: every other script of testicle, outside its test folders, read as text, comments left out.

## Requirements

- `spirit/element/testicleWords/script.js` is there.
- No other script of testicle, its elements in spirit/element among them, builds a result icon (✅, ❌) or a status phrase itself: "<x> of <n> reported", "running <suite> for <script>", "classifying <n> of <m>", the words success and failure.
- The result row (`spirit/element/search/testicle/row/script.js`) and the published data (`spirit/app/testicle/job/publishdata/cgi/script.js`) each require `spirit/element/testicleWords/script.js`; the status box draws icons alone since its text rows went (goal/G49.70). The server words nothing since the doing text went.

- **name**: a script.js is named by its folder
  alone, server for spirit/app/desk/server/script.js; a suite by the folder it tests, server for spirit/app/desk/server/test/script.js;
  any other file by its own file name; no name ends in script.js.
