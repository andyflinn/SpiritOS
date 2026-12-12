'use strict';
const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/scriptFact/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
const valid = function (v) { try { return T.isValid(v) === true; } catch (e) { return false; } };
const HASH = 'a'.repeat(64);
const fact = function () {
  return {
    scriptFile: { name: 'spirit/fs/script.js', hash: HASH, size: 120 },
    reds: 1,
    browser: true,
    node: false,
    exposed: ['spirit.fs.loadFile'],
    requires: ['spirit/script.js'],
    requiredBy: ['spirit/fs/fileSystem/script.js'],
    testFile: { hash: HASH, size: 300 },
    tests: [{ title: 'it loads', green: true, severity: 0.2 }, { title: 'it refuses', green: false, severity: 0.9 }],
    generalTests: [{ name: 'spirit/testicle/test/any/typeRules/script.js', hash: HASH, size: 90, tests: [{ title: 'a type is named', green: true, severity: 0.5 }] }]
  };
};
const without = function (key) { const f = fact(); delete f[key]; return f; };
const with_ = function (key, value) { const f = fact(); f[key] = value; return f; };

test.run('spirit/type/object/scriptFact/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object' && typeof T.isValid === 'function' && typeof T.defaultValue === 'function' && typeof T.ruleDescription === 'function') || false;
}, test.limit.quick);
test.run('a fact as the record step writes it passes, and so does its default value', 0.2, function () {
  if (!T) return false;
  return (valid(fact()) && valid(T.defaultValue())) || false;
}, test.limit.quick);
test.run('a fact with no tests and no general tests, no exposed list and no requires passes', 0.2, function () {
  if (!T) return false;
  return valid(Object.assign(fact(), { tests: [], generalTests: [], exposed: [], requires: [], requiredBy: [] })) || false;
}, test.limit.quick);
test.run('each member missing is refused: scriptFile, reds, browser, node, exposed, requires, requiredBy, testFile, tests, generalTests', 0.2, function () {
  if (!T) return false;
  return ['scriptFile', 'reds', 'browser', 'node', 'exposed', 'requires', 'requiredBy', 'testFile', 'tests', 'generalTests'].every(function (k) { return throws(without(k)); }) || false;
}, test.limit.quick);
test.run('a member of the wrong type is refused: reds a string, browser a number, exposed a string, requires a list of numbers', 0.2, function () {
  if (!T) return false;
  return (throws(with_('reds', 'one')) && throws(with_('browser', 1)) && throws(with_('exposed', 'spirit.fs.loadFile')) && throws(with_('requires', [1, 2]))) || false;
}, test.limit.quick);
test.run('a scriptFile with a wrong member and a testFile with no hash are refused', 0.2, function () {
  if (!T) return false;
  return (throws(with_('scriptFile', { name: 'spirit/fs/script.js', hash: HASH })) && throws(with_('testFile', { size: 3 }))) || false;
}, test.limit.quick);
test.run('a test entry with no green or a severity above 1 is refused, in tests and inside a general test', 0.2, function () {
  if (!T) return false;
  const inGeneral = fact();
  inGeneral.generalTests[0].tests = [{ title: 'x', green: 'yes', severity: 0.1 }];
  return (throws(with_('tests', [{ title: 'x', severity: 0.1 }])) && throws(with_('tests', [{ title: 'x', green: true, severity: 1.5 }])) && throws(inGeneral)) || false;
}, test.limit.quick);
test.run('a general test with no name or no tests list is refused', 0.2, function () {
  if (!T) return false;
  return (throws(with_('generalTests', [{ hash: HASH, size: 1, tests: [] }])) && throws(with_('generalTests', [{ name: 'spirit/x/script.js', hash: HASH, size: 1 }]))) || false;
}, test.limit.quick);
test.run('a member the fact does not hold and what is no object are refused', 0.2, function () {
  if (!T) return false;
  return (throws(with_('extra', true)) && throws(null) && throws([fact()]) && throws('fact')) || false;
}, test.limit.quick);
