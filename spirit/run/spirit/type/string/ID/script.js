'use strict';
if (typeof module === 'object' && module && module.exports && typeof require === 'function') require('../../../script.js');
(function (root) {
  var KEY = /^MCowBQYDK2VwAyEA[A-Za-z0-9+/]{43}=$/;
  function no(why) { throw new Error(why); }
  var onNode = typeof module === 'object' && !!module && typeof require === 'function' && typeof __dirname === 'string';
  var fs = onNode ? require('fs') : null;
  var path = onNode ? require('path') : null;
  var sqlite = null;
  try { sqlite = onNode ? require('node:sqlite') : null; } catch (e) { sqlite = null; }
  var knows;
  var ownOnDisc = '';
  var pageContacts = null;
  if (typeof require !== 'function' && root && root.spirit && typeof root.spirit.requireScript === 'function') {
    try { Promise.resolve(root.spirit.requireScript('spirit/contact/script.js')).then(function (b) { pageContacts = b || null; }, function () {  }); } catch (e) {  }
  }
  function onPage() {
    var C = pageContacts && pageContacts.client;
    if (!C || typeof C.contact !== 'function') return null;
    return function (k) { var N = root.spirit.nodeFacts; return (N && N.key === k) || !!C.contact(k); };
  }
  function nodeKnows() {
    if (knows !== undefined) return knows;
    if (!onNode) return onPage();
    knows = null;
    try {
      var state = path.join(__dirname, '..', '..', '..', 'state');
      var dbFile = path.join(state, 'node.db');
      if (!fs.existsSync(dbFile)) return knows;
      var own = ownOnDisc = '';
      try { own = ownOnDisc = String(JSON.parse(fs.readFileSync(path.join(state, 'identity.json'), 'utf8')).publicKey || ''); } catch (e) { own = ownOnDisc = ''; }
      var db = new sqlite.DatabaseSync(dbFile, { readOnly: true });
      var q = db.prepare('SELECT 1 AS k FROM contact WHERE publicKey = ?');
      var g = db.prepare('SELECT 1 AS k FROM grants WHERE peer_id = ? LIMIT 1');
      knows = function (k) {
        var N = root && root.spirit && root.spirit.nodeFacts;
        if (k === own || (N && N.key === k)) return true;
        try { return !!q.get(k) || !!g.get(k); } catch (e) { return true; }
      };
    } catch (e) { knows = null; }
    return knows;
  }
  var MAX_BYTES = 60;
  var T = {
    MAX_BYTES: MAX_BYTES,
    FORM: KEY,
    defaultValue: function () {
      var N = root && root.spirit && root.spirit.nodeFacts;
      var own = N && typeof N.key === 'string' ? N.key : '';
      if (!KEY.test(own)) { nodeKnows(); own = ownOnDisc; }
      return KEY.test(own) ? own : 'MCowBQYDK2VwAyEA' + 'A'.repeat(43) + '=';
    },
    ruleDescription: function () { return 'an ID: a public key, MCowBQYDK2VwAyEA then 43 base64 characters and ='; },
    isValid: function (v) {
      if (typeof v !== 'string') no('an ID is a string');
      if (!KEY.test(v)) no('an ID is a public key: MCowBQYDK2VwAyEA, 43 more base64 characters, then =');
      var known = nodeKnows();
      if (known && !known(v)) no('an ID is a key this node knows: its own, or one in its shadow roll');
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
