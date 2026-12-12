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
const leaf = function (t) { return { title: t, paragraph: 'a few words about ' + t }; };

test.run('spirit/type/object/doc/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object' && typeof T.isValid === 'function' && typeof T.defaultValue === 'function' && typeof T.ruleDescription === 'function') || false;
}, test.limit.quick);
test.run('a doc with a title and a paragraph passes, with or without detail', 0.2, function () {
  if (!T) return false;
  return (valid(leaf('one')) && valid({ title: 'one', paragraph: 'p', detail: [] })) || false;
}, test.limit.quick);
test.run('a doc holding docs in detail passes, five levels down too', 0.2, function () {
  if (!T) return false;
  let deep = leaf('level 5');
  for (let n = 4; n >= 1; n -= 1) deep = { title: 'level ' + n, paragraph: 'p', detail: [deep, leaf('side ' + n)] };
  return valid(deep) || false;
}, test.limit.quick);
test.run('a doc deep inside detail with a wrong member is refused', 0.2, function () {
  if (!T) return false;
  const bad = { title: 'top', paragraph: 'p', detail: [leaf('fine'), { title: 'mid', paragraph: 'p', detail: [{ title: 5, paragraph: 'p' }] }] };
  return throws(bad) || false;
}, test.limit.quick);
test.run('a missing title, a missing paragraph, a member it does not hold and a detail that is no list are refused', 0.2, function () {
  if (!T) return false;
  return (throws({ paragraph: 'p' }) && throws({ title: 't' }) && throws({ title: 't', paragraph: 'p', extra: true }) && throws({ title: 't', paragraph: 'p', detail: leaf('x') })) || false;
}, test.limit.quick);
test.run('what is no object is refused: null, a list, a string', 0.2, function () {
  if (!T) return false;
  return (throws(null) && throws([leaf('x')]) && throws('doc')) || false;
}, test.limit.quick);
