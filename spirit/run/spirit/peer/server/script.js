'use strict';
require('../../script.js');

function verbs(node) {
  return {
    'post': { handler: function (rq, rs) {
      node.hub.handlePost(rq, rs, node.readJsonBody, { router: node.router() });
    } },
    'acquire': { handler: function (rq, rs) { node.hub.handleContact(rq, rs, node.readJsonBody); } },
  };
}

module.exports = { verbs: verbs };
