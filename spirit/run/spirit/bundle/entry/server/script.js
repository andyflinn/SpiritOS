'use strict';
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

module.exports = { verbs: verbs };
