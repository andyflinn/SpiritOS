'use strict';
(function (root) {
  function no(why) { throw new Error(why); }
  function plain(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  var T = {
    members: { title: 'spirit/type/string/label/script.js', paragraph: 'spirit/type/string/paragraph/script.js', detail: ['spirit/type/object/doc/script.js'] },
    defaultValue: function () { return { title: 'a script', paragraph: 'what it does' }; },
    ruleDescription: function () { return 'a doc: a title and a paragraph, and optionally detail, a list of docs'; },
    isValid: function (v) {
      if (!plain(v)) no('a doc is an object');
      Object.keys(v).forEach(function (k) { if (k !== 'title' && k !== 'paragraph' && k !== 'detail') no('a doc holds no member ' + k); });
      if (typeof v.title !== 'string' || !v.title) no('a doc has a title, a word or more');
      if (typeof v.paragraph !== 'string') no('a doc has a paragraph, a string');
      if ('detail' in v) {
        if (!Array.isArray(v.detail)) no('the detail of a doc is a list of docs');
        v.detail.forEach(function (d) { T.isValid(d); });
      }
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
