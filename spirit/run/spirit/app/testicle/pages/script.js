'use strict';
(function () {
  const PAGE = 'spirit/app/testicle/pages/mount.html';
  const MODULE = /^spirit(\/[A-Za-z0-9._-]+)+$/;

  function url(port, module) {
    if (!Number.isInteger(port) || port <= 0) return null;
    if (typeof module !== 'string' || !MODULE.test(module) || module.indexOf('..') !== -1) return null;
    return 'http://127.0.0.1:' + port + '/' + PAGE + '?module=' + module;
  }

  if (typeof module === 'object' && module && module.exports) module.exports = { url };
}());
