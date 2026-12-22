'use strict';
(function () {

function verbs(node) {
  const auth = node.apiAuth;
  const op = function (name) { return node.authVerb(function (b) { return auth.bundle(Object.assign({}, b, { op: name })); }); };
  return {
    'search': { handler: op('search') },
    'get': { handler: op('get') },
    'add': { handler: op('add') },
    'delete': { handler: op('delete') },
  };
}

if (typeof module !== 'undefined' && module) module.exports = { verbs: verbs };
}());
