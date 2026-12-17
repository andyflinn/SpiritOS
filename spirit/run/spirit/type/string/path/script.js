'use strict';
(function (root) {
  var MAX_BYTES = 260;
  function bytes(s) { return new TextEncoder().encode(s).length; }
  function no(why) { throw new Error(why); }
  var ROUTE_TYPE = null;
  var routeAsked = root && root.spirit && typeof root.spirit.requireScript === 'function' ? root.spirit.requireScript('spirit/type/string/route/script.js') : null;
  if (routeAsked && typeof routeAsked.then === 'function') routeAsked.then(function (m) { ROUTE_TYPE = m; }, function () {  }); else ROUTE_TYPE = routeAsked;
  function route() {
    if (ROUTE_TYPE && typeof ROUTE_TYPE.isValid === 'function') return ROUTE_TYPE;
    var S = (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null);
    var m = S ? S.requireScript('spirit/type/string/route/script.js') : null;
    if (m && typeof m.isValid === 'function') { ROUTE_TYPE = m; return m; }
    throw new Error('a path needs spirit.type.string.route, not loaded yet');
  }
  var T = {
    MAX_BYTES: MAX_BYTES,
    defaultValue: function () { return 'spirit'; },
    ruleDescription: function () { return 'a path: spirit, then folders joined by dots, at most 260 bytes'; },
    isValid: function (v) {
      if (typeof v !== 'string') no('a path is a string');
      route().isValid(v);
      if (v !== 'spirit' && v.indexOf('spirit.') !== 0) no('a path starts with spirit, its folders joined by dots: spirit.app.desk');
      if (bytes(v) > MAX_BYTES) no('a path is at most ' + MAX_BYTES + ' bytes');
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
