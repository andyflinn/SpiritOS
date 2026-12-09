'use strict';
require('../../script.js');

function verbs(node) {
  const auth = node.apiAuth;
  return {
    'search': { handler: node.authVerb(auth.search) },
    'get': { handler: node.authVerb(auth.query) },
    'add': { handler: node.authVerb(auth.grant) },
    'delete': { handler: node.authVerb(auth.revoke) },
  };
}

module.exports = { verbs: verbs };
