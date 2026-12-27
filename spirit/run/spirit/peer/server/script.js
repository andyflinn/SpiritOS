'use strict';
(function () {

function verbs(node) {
  return {
    'post': { handler: function (rq, rs) {
      node.hub.handlePost(rq, rs, node.readJsonBody, { router: node.router() });
    } },
    'acquire': { handler: function (rq, rs) { node.hub.handleContact(rq, rs, node.readJsonBody); } },
  };
}

if (typeof module !== 'undefined' && module) module.exports = { verbs: verbs };
}());
