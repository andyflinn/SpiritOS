'use strict';
(function (root) {
  function no(why) { throw new Error(why); }
  function plain(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function type(name) { var S = (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); return S.requireScript('spirit/type/' + name + '/script.js'); }
  function shape(doc, route, index) {
    if (!plain(doc)) no('a doc is an object');
    Object.keys(doc).forEach(function (k) { if (k !== 'segment' && k !== 'title' && k !== 'paragraph' && k !== 'detail') no('a doc holds no member ' + k); });
    type('string/word').isValid(doc.segment);
    type('string/label').isValid(doc.title);
    type('string/paragraph').isValid(doc.paragraph);
    var here = route ? route + '.' + doc.segment : doc.segment;
    index.push({ route: here, doc: doc });
    if ('detail' in doc) {
      if (!Array.isArray(doc.detail)) no('the detail of a doc is a list of docs');
      var seen = {};
      doc.detail.forEach(function (d) {
        if (plain(d) && typeof d.segment === 'string') {
          if (seen[d.segment]) no('two sub-docs of a doc hold the same segment ' + d.segment);
          seen[d.segment] = true;
        }
        shape(d, here, index);
      });
    }
  }
  function links(text, routes, linklabel, routeType) {
    var from = 0;
    for (;;) {
      var open = text.indexOf('{link', from);
      if (open === -1) return;
      if (text.charAt(open + 5) !== ':') no('a link opens with {link: and a route');
      var at = open + 6;
      var stop = at;
      while (stop < text.length && text.charAt(stop) !== ':' && text.charAt(stop) !== '}') stop += 1;
      if (stop >= text.length) no('a link is closed by a curly brace');
      var route = text.slice(at, stop);
      routeType.isValid(route);
      if (!routes[route]) no('a link points to no section of its document: ' + route);
      var end = stop;
      if (text.charAt(stop) === ':') {
        end = text.indexOf('}', stop + 1);
        if (end === -1) no('a link is closed by a curly brace');
        linklabel.isValid(text.slice(stop + 1, end));
      }
      from = end + 1;
    }
  }
  function judge(doc) {
    var index = [];
    shape(doc, '', index);
    var routes = {};
    index.forEach(function (e) { routes[e.route] = true; });
    var linklabel = type('string/linklabel');
    var routeType = type('string/route');
    index.forEach(function (e) { links(e.doc.paragraph, routes, linklabel, routeType); });
    return true;
  }
  var T = {
    members: { segment: 'spirit/type/string/word/script.js', title: 'spirit/type/string/label/script.js', paragraph: 'spirit/type/string/paragraph/script.js', detail: ['spirit/type/object/doc/script.js'] },
    defaultValue: function () { return { segment: 'doc', title: 'a script', paragraph: 'what it does' }; },
    ruleDescription: function () { return 'a doc: a segment, a title and a paragraph, and optionally detail, a list of docs with their own segments; a link {link:route:text} points to a section of the same doc'; },
    isValid: function (v) { return judge(v); },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
