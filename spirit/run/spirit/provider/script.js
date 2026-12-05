'use strict';
// spirit/run/spirit/provider/script.js
// THE spirit.provider BRANCH (goal/G49.47, box v18): the accounts with outside services, a table of node.db: url, secrets, plugin
// whether it last failed. NO COST AND NO MODEL (Andy: "throw out model and cost shit from the provider/api system"). Which account serves an api, and with what settings, is the spirit.provider.offer branch's, in
// ./offer/. Every argument and answer is checked by its <verb>.json beside this file. The node mounts it as spirit.provider; its
// handlers are ./server/script.js.
//   search {text?}   the rows ranked by the words: { items, more }
//   get {id}         one row, its secrets never in it: secretsSet names those that are set
//   add {icon, label, url, plugin?, secrets?, refuseMultipleRequests?}   a new row: { id }. With refuseMultipleRequests the proxy
//                    refuses a request for work while another is at that provider (goal/G49.49, point 13)
//   set {id, ...}    changes the fields it names; secrets changes only the names given: { id }
//   delete {id}      refused while a pairing row names it: { id }
// ITS CLIENT, REQUIRED HERE AND NOWHERE ELSE (goal/G47.1): whoever requires this branch has its rows with it.
if (typeof require === 'function') require('../script.js').requireScript('spirit/provider/client/script.js'); else window.spirit.requireScript('spirit/provider/client/script.js');
module.exports = {
  verbs: ['search', 'get', 'add', 'set', 'delete'],
};
