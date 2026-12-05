'use strict';
// spirit/run/spirit/provider/offer/script.js
// THE spirit.provider.offer BRANCH (goal/G49.47, box v18): the pairings, a table of node.db. A row is one api (its folder) with
// one provider row, the settings of that pairing and a default mark; each api has one default row. The same api and provider may
// stand in several rows. Every argument and answer is checked by its <verb>.json beside this file.
//   search {text?, api?, provider?}   the rows, narrowed by each filter given: { items, more }
//   get {id}                          one row
//   add {api, provider, icon, label, default?, settings?}   an api's first row is its default: { id }
//   set {id, ...}                     changes the fields it names; default true moves the default here: { id }
//   delete {id}                       an api's default row is refused while it has other rows: { id }
// ITS CLIENT, REQUIRED HERE AND NOWHERE ELSE (goal/G47.1): whoever requires this branch has its rows with it.
if (typeof require === 'function') require('../../script.js').requireScript('spirit/provider/offer/client/script.js'); else window.spirit.requireScript('spirit/provider/offer/client/script.js');
module.exports = {
  verbs: ['search', 'get', 'add', 'set', 'delete'],
};
