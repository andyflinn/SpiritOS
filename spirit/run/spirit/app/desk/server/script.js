'use strict';
require('../../../script.js');

// spirit/run/spirit/app/desk/server/script.js
// THE DESK'S SERVER SCRIPT (goal/G43.27, requirement 23; Andy: "look at agent.js, that's how it's done..."). The node starts this
// name: it loads ../engine/script.js, the desk server. The page loads the app's main element, ../element/script.js, itself (goal/G43.32, rule 4).
spirit.requireScript('spirit/app/desk/engine/script.js');
