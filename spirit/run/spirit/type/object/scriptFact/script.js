'use strict';
(function (root) {
  function no(why) { throw new Error(why); }
  function plain(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function only(v, names, what) { Object.keys(v).forEach(function (k) { if (names.indexOf(k) === -1) no(what + ' holds no member ' + k); }); names.forEach(function (k) { if (!(k in v)) no(what + ' lacks ' + k); }); }
  function count(v, what) { if (typeof v !== 'number' || !isFinite(v) || v < 0 || Math.floor(v) !== v) no(what + ' is a count'); }
  function text(v, what) { if (typeof v !== 'string') no(what + ' is a string'); }
  function list(v, what, each) { if (!Array.isArray(v)) no(what + ' is a list'); v.forEach(each); }
  function file(v, what) { if (!plain(v)) no(what + ' is an object'); only(v, ['hash', 'size'], what); text(v.hash, what + ' hash'); count(v.size, what + ' size'); }
  function entry(t, what) {
    if (!plain(t)) no(what + ' is an object');
    only(t, ['title', 'green', 'severity'], what);
    text(t.title, what + ' title');
    if (typeof t.green !== 'boolean') no(what + ' green is true or false');
    if (typeof t.severity !== 'number' || !(t.severity >= 0 && t.severity <= 1)) no(what + ' severity is from 0 to 1');
  }
  var T = {
    members: { scriptFile: 'spirit/type/object/scriptFile/script.js', reds: 'spirit/type/number/count/script.js', browser: 'spirit/type/boolean/script.js', node: 'spirit/type/boolean/script.js', exposed: ['spirit/type/string/path/script.js'], requires: ['spirit/type/string/file/script.js'], requiredBy: ['spirit/type/string/file/script.js'], testFile: 'a hash and a size', tests: 'a list of test entries', generalTests: 'a list of general tests' },
    defaultValue: function () { return { scriptFile: { name: 'spirit/script.js', hash: '', size: 0 }, reds: 0, browser: true, node: true, exposed: [], requires: [], requiredBy: [], testFile: { hash: '', size: 0 }, tests: [], generalTests: [] }; },
    ruleDescription: function () { return 'the facts of a script, every member required: scriptFile, reds, browser, node, exposed, requires, requiredBy, testFile, tests and generalTests'; },
    isValid: function (v) {
      if (!plain(v)) no('a fact is an object');
      only(v, Object.keys(T.members), 'a fact');
      if (!plain(v.scriptFile)) no('scriptFile is an object');
      only(v.scriptFile, ['name', 'hash', 'size'], 'scriptFile');
      text(v.scriptFile.name, 'scriptFile name'); text(v.scriptFile.hash, 'scriptFile hash'); count(v.scriptFile.size, 'scriptFile size');
      count(v.reds, 'reds');
      if (typeof v.browser !== 'boolean') no('browser is true or false');
      if (typeof v.node !== 'boolean') no('node is true or false');
      list(v.exposed, 'exposed', function (e) { text(e, 'an exposed entry'); });
      list(v.requires, 'requires', function (e) { text(e, 'a required script'); });
      list(v.requiredBy, 'requiredBy', function (e) { text(e, 'a requiring script'); });
      file(v.testFile, 'testFile');
      list(v.tests, 'tests', function (t) { entry(t, 'a test'); });
      list(v.generalTests, 'generalTests', function (g) {
        if (!plain(g)) no('a general test is an object');
        only(g, ['name', 'hash', 'size', 'tests'], 'a general test');
        text(g.name, 'a general test name'); text(g.hash, 'a general test hash'); count(g.size, 'a general test size');
        list(g.tests, 'the tests of a general test', function (t) { entry(t, 'a test'); });
      });
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
