'use strict';
// spirit/run/spirit/bundle/entry/server/script.js
// THE spirit.bundle.entry BRANCH'S NODE WORK (goal/G49.39; as every branch's, goal/G49.25, Q5): serveCommon's scan mounts these
// answers under spirit.bundle.entry, each call checked against spirit/bundle/entry/script.js first.
//
//   verbs(node) -> { <verb>: { handler } }, each verb's request and reply in its <verb>.json (goal/G49.42); node is what the node server hands every branch (spirit/server/script.js,
//                  branchNode): here the owner's allow-table, spirit/grant/auth/script.js's, which takes one operation per verb.
//                  A relay keeps no bundles: none there.
//
// THE AUTH TABLES, A BRANCH EACH (goal/G49.21, box v24): search, get, add and delete. Local (wire: false).
require('../../../script.js');

function verbs(node) {
  const auth = node.apiAuth;
  const op = function (name) { return node.authVerb(function (b) { return auth.entry(Object.assign({}, b, { op: name })); }); };
  return {
    'search': { handler: op('search') },
    'get': { handler: op('get') },
    'add': { handler: op('add') },
    'delete': { handler: op('delete') },
  };
}

// What it hands out: an object holding its function (goal/G49.16; Andy: "A FUNCTION MUST ALWAYS BE INSTALLED INSIDE A CONTAINING OBJECT. PERIOD!").
module.exports = { verbs: verbs };
