'use strict';
const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/doc/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
const valid = function (v) { try { return T.isValid(v) === true; } catch (e) { return false; } };
const leaf = function (id, p) { return { segment: id, title: 'about ' + id, paragraph: p || 'a few words about ' + id }; };
const section = function (id, p, detail) { const d = leaf(id, p); if (detail) d.detail = detail; return d; };
const withLinks = function (rootP, introP, partP) {
  return { segment: 'doc', title: 'the doc', paragraph: rootP || 'the root', detail: [section('intro', introP), section('body', 'the body', [section('part', partP), section('other')])] };
};
const link = function (p) { return valid(withLinks(p)); };

test.run('spirit/type/object/doc/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object' && typeof T.isValid === 'function' && typeof T.defaultValue === 'function' && typeof T.ruleDescription === 'function') || false;
}, test.limit.quick);
test.run('its members are segment, title, paragraph and detail: the segment by the word type, the title by the label type', 0.4, function () {
  if (!T || !T.members) return false;
  return (T.members.segment === 'spirit/type/string/word/script.js' && T.members.title === 'spirit/type/string/label/script.js' &&
    T.members.paragraph === 'spirit/type/string/paragraph/script.js' && Array.isArray(T.members.detail) && T.members.detail[0] === 'spirit/type/object/doc/script.js' &&
    Object.keys(T.members).sort().join(',') === 'detail,paragraph,segment,title') || false;
}, test.limit.quick);
test.run('its defaultValue is a valid doc and holds a segment', 0.4, function () {
  if (!T) return false;
  try { const d = T.defaultValue(); return (typeof d.segment === 'string' && T.isValid(d) === true) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('a doc with a segment, a title and a paragraph passes, with or without detail', 0.2, function () {
  if (!T) return false;
  return (valid(leaf('one')) && valid({ segment: 'one', title: 'one', paragraph: 'p', detail: [] })) || false;
}, test.limit.quick);
test.run('a doc holding docs in detail passes, five levels down too', 0.2, function () {
  if (!T) return false;
  let deep = leaf('five');
  const names = ['four', 'three', 'two', 'one'];
  names.forEach(function (n) { deep = { segment: n, title: 'level ' + n, paragraph: 'p', detail: [deep, leaf('side' + n.charAt(0))] }; });
  return valid(deep) || false;
}, test.limit.quick);
test.run('a doc deep inside detail with a wrong member is refused', 0.2, function () {
  if (!T) return false;
  const bad = { segment: 'top', title: 'top', paragraph: 'p', detail: [leaf('fine'), { segment: 'mid', title: 'mid', paragraph: 'p', detail: [{ segment: 'low', title: 5, paragraph: 'p' }] }] };
  return throws(bad) || false;
}, test.limit.quick);
test.run('a missing segment, title or paragraph, a member it does not hold and a detail that is no list are refused', 0.2, function () {
  if (!T) return false;
  return (throws({ title: 't', paragraph: 'p' }) && throws({ segment: 'a', paragraph: 'p' }) && throws({ segment: 'a', title: 't' }) &&
    throws({ segment: 'a', title: 't', paragraph: 'p', extra: true }) && throws({ segment: 'a', title: 't', paragraph: 'p', detail: leaf('x') })) || false;
}, test.limit.quick);
test.run('a section deep in detail with no segment is refused: both the root and every section hold a segment', 0.4, function () {
  if (!T) return false;
  return throws({ segment: 'a', title: 't', paragraph: 'p', detail: [leaf('b'), { segment: 'c', title: 't', paragraph: 'p', detail: [{ title: 'no id', paragraph: 'p' }] }] }) || false;
}, test.limit.quick);
test.run('a segment that is no word is refused, at the root and deep down: capitals, a digit, a dash, a dot, 33 letters, empty, a number', 0.4, function () {
  if (!T) return false;
  const bad = ['Intro', 'sec1', 'a-b', 'a.b', 'a'.repeat(33), '', 5, null];
  return bad.every(function (id) {
    return throws({ segment: id, title: 't', paragraph: 'p' }) && throws({ segment: 'top', title: 't', paragraph: 'p', detail: [{ segment: id, title: 't', paragraph: 'p' }] });
  }) && valid(leaf('a'.repeat(32))) || false;
}, test.limit.quick);
test.run('what is no object is refused: null, a list, a string, a number', 0.2, function () {
  if (!T) return false;
  return (throws(null) && throws([leaf('x')]) && throws('doc') && throws(5) && throws(undefined)) || false;
}, test.limit.quick);
test.run('two sub-docs in one detail list with the same segment are refused, at the root and deep down', 0.4, function () {
  if (!T) return false;
  return (throws({ segment: 'a', title: 't', paragraph: 'p', detail: [leaf('x'), leaf('x')] }) &&
    throws({ segment: 'a', title: 't', paragraph: 'p', detail: [section('m', 'p', [leaf('x'), leaf('y'), leaf('x')])] })) || false;
}, test.limit.quick);
test.run('the same segment in two different detail lists is fine: only siblings must differ', 0.4, function () {
  if (!T) return false;
  return valid({ segment: 'a', title: 't', paragraph: 'p', detail: [section('m', 'p', [leaf('x')]), section('n', 'p', [leaf('x')])] }) || false;
}, test.limit.quick);
test.run('a link {link:doc.intro:the intro} to a section of the document passes, in the root and in a section', 0.4, function () {
  if (!T) return false;
  return (link('see {link:doc.intro:the intro} now') && valid(withLinks('r', 'see {link:doc.body.part:the part}', 'ok'))) || false;
}, test.limit.quick);
test.run('a link without text {link:doc.intro} passes', 0.4, function () {
  if (!T) return false;
  return link('see {link:doc.intro} now') || false;
}, test.limit.quick);
test.run('a link to the root is the root segment alone: {link:doc} passes', 0.4, function () {
  if (!T) return false;
  return (link('back to {link:doc:the top}') && link('back to {link:doc}')) || false;
}, test.limit.quick);
test.run('a link to a deep section and a link from a deep section to another branch pass', 0.4, function () {
  if (!T) return false;
  return (link('{link:doc.body.part:deep}') && valid(withLinks('r', 'i', 'see {link:doc.intro:the intro} and {link:doc.body.other}'))) || false;
}, test.limit.quick);
test.run('several links in one paragraph pass, and one refused among them refuses the paragraph', 0.4, function () {
  if (!T) return false;
  return (link('{link:doc.intro:a} and {link:doc.body:b} and {link:doc}') && !link('{link:doc.intro:a} and {link:doc.nowhere:b}')) || false;
}, test.limit.quick);
test.run('a link to a section that is not there is refused: a dead link cannot exist', 0.4, function () {
  if (!T) return false;
  return ['{link:doc.nothing}', '{link:doc.intro.deeper}', '{link:doc.body.part.deeper:x}', '{link:doc.body.intro}', '{link:doc.part}'].every(function (p) { return !link(p); }) || false;
}, test.limit.quick);
test.run('a link that does not start with the root segment is refused, a relative one too', 0.4, function () {
  if (!T) return false;
  return ['{link:other.intro}', '{link:intro}', '{link:body.part}', '{link:.intro}', '{link:..doc}', '{link:./intro}', '{link:../doc}', '{link:spirit.doc.intro}'].every(function (p) { return !link(p); }) || false;
}, test.limit.quick);
test.run('a link whose route is no route is refused: capitals, a slash, a space, an empty route, a doubled dot', 0.4, function () {
  if (!T) return false;
  return ['{link:Doc.intro}', '{link:doc/intro}', '{link:doc intro}', '{link:}', '{link:doc..intro}', '{link:doc.intro.}', '{link:doc.The intro}'].every(function (p) { return !link(p); }) || false;
}, test.limit.quick);
test.run('a link with an empty text {link:doc.intro:} is refused', 0.4, function () {
  if (!T) return false;
  return (!link('x {link:doc.intro:} y') && !link('x {link:doc.intro:   } y')) || false;
}, test.limit.quick);
test.run('a link text is a link label: 64 bytes pass, 65 bytes, an invisible character and an opening brace are refused', 0.4, function () {
  if (!T) return false;
  return (link('{link:doc.intro:' + 'a'.repeat(64) + '}') && !link('{link:doc.intro:' + 'a'.repeat(65) + '}') && !link('{link:doc.intro:a‍b}') && !link('{link:doc.intro:a{b}')) || false;
}, test.limit.quick);
test.run('a text may hold a colon: {link:doc.intro:see: this} passes, the route ends at the first colon', 0.4, function () {
  if (!T) return false;
  return link('{link:doc.intro:see: this}') || false;
}, test.limit.quick);
test.run('a link tag that is not closed is refused: {link:doc.intro and {link:doc.intro:text', 0.4, function () {
  if (!T) return false;
  return (!link('x {link:doc.intro y') && !link('x {link:doc.intro:text') && !link('{link:')) || false;
}, test.limit.quick);
test.run('a brace that does not open a link is plain text: {not a link} and a lone } pass', 0.4, function () {
  if (!T) return false;
  return (link('braces {like this} are text') && link('a lone } is text') && link('a {Link:x} too')) || false;
}, test.limit.quick);
test.run('the first closing brace ends the tag, so a tag follows another: {link:doc.intro:a}{link:doc.body:b} passes', 0.4, function () {
  if (!T) return false;
  return link('{link:doc.intro:a}{link:doc.body:b}') || false;
}, test.limit.quick);
test.run('the doc is judged from its root: a link inside a deep section reaches a section of another branch of the same document', 0.4, function () {
  if (!T) return false;
  const d = { segment: 'r', title: 'r', paragraph: 'p', detail: [section('a', 'p', [section('b', 'see {link:r.c.d:there}')]), section('c', 'p', [leaf('d')])] };
  return valid(d) || false;
}, test.limit.quick);
test.run('a sub-doc is judged only as part of its document: it passes with its link in the whole and is refused on its own', 0.6, function () {
  if (!T) return false;
  const sub = section('part', 'back to {link:doc.intro:the intro}');
  const whole = { segment: 'doc', title: 't', paragraph: 'p', detail: [leaf('intro'), section('body', 'p', [sub])] };
  return (valid(whole) && throws(sub)) || false;
}, test.limit.quick);
test.run('isValid recurses through a private function: on a doc of three levels it is asked once', 0.6, function () {
  if (!T) return false;
  const real = T.isValid;
  let asked = 0;
  let ok = false;
  try {
    T.isValid = function (v) { asked += 1; return real.call(T, v); };
    ok = T.isValid({ segment: 'a', title: 't', paragraph: 'p', detail: [section('b', 'p', [leaf('c')]), leaf('d')] }) === true;
  } catch (e) { ok = false; }
  T.isValid = real;
  return (ok && asked === 1) || false;
}, test.limit.quick);
test.run('the type holds no member that judges a sub-doc: its keys are members, defaultValue, ruleDescription and isValid', 0.4, function () {
  if (!T) return false;
  return Object.keys(T).sort().join(',') === 'defaultValue,isValid,members,ruleDescription' || false;
}, test.limit.quick);
test.run('a link in a paragraph that is not valid as a paragraph is refused: 2049 bytes of text around a good link', 0.4, function () {
  if (!T) return false;
  return !link('{link:doc.intro:ok}' + 'a'.repeat(2049)) || false;
}, test.limit.quick);
