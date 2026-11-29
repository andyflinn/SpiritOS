'use strict';
// spirit/run/spirit/app/backup/script.js: the backup app's interface (goal/G49.31: a cgi app, its one verb run)
// THE backup SERVER'S INTERFACE (goal/G32.3): every verb it serves, each argument with its rule (spirit.js's
// standard, '?' optional). The node answers this text to api {family} without the server hearing of it, and maps it
// to its name: it names no family of its own. The rules are written by hand from the handler in cgi/script.js, not from
// the request shapes: an argument a handler cannot do without is required, and each carries the tightest rule every
// value the handler takes still passes. The server checks everything again. A verb added to the server is added here,
// in the same commit.
// ITS CLIENT, REQUIRED HERE AND NOWHERE ELSE (goal/G47.1; Andy's rule: "every api.js requires it's companion data.js, and is the
// only script to require that data.js"): whoever requires this branch has its client with it, on a page and in node.
if (typeof require === 'function') require('../../script.js').requireScript('spirit/app/backup/client/script.js'); else window.spirit.requireScript('spirit/app/backup/client/script.js');
module.exports = {
  verbs: {
    // ONE COPY OF THE NODE'S STATE (goal/G49.31, box v9): it answers started and copies on; what it did is told on the app's job.
    // It takes nothing for now (Andy: "the run command may later have arguments (restore etc, oos for now)").
    run: {},
  },
};
