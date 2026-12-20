'use strict';
(function () {
  function verbs(node) {
    const apps = node.appBranch;
    return {
      'search': { handler: node.proxyVerb(function (b) { return apps.search(b); }) },
      'active': { handler: node.proxyVerb(function (b) { return apps.active(b); }) },
      'label': { handler: node.proxyVerb(function (b) { return apps.label(b); }) },
      'icon': { handler: node.proxyVerb(function (b) { return apps.icon(b); }) },
    };
  }

  if (typeof module === 'object' && module && module.exports) module.exports = { verbs: verbs };
}());
