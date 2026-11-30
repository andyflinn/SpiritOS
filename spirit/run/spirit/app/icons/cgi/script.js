'use strict';
require('../../../script.js');

// spirit/run/spirit/app/icons/cgi/script.js
// THE ICONS APP'S NODE SCRIPT (goal/G43.19, box v16, 7; a cgi app since goal/G49.35). Its contract and its test: ./test/script.md and ./test/script.js.
// A one-shot run (Andy: "the node must execute spirit/app/<name>/<name>.js with the request, instead of routing it to a server,
// like a cgi-script, and that process lives only as long as the request."): it requires ../engine/script.js, which answers the one
// call. The page loads the app's main element, ../element/script.js, itself (goal/G43.32, rule 4).
spirit.requireScript('spirit/app/icons/engine/script.js');
