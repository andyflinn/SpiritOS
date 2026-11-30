'use strict';
require('../../../script.js');

// spirit/run/spirit/element/joinSteps/test/script.js
// The tests of spirit/element/joinSteps/script.js, and of no other module (spec: ./script.md). Its own test, owed since the
// rule "every production script has its own test" (goal/G47.1, box v72).
//
// The Join app's steps, decided in one place (goal/G30.1). Pure: the browser file runs in node on a window of its own, and
// the steps are the join list's own (goal/G49.37), with the face steps its code still knows.

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
// What it judges, by its run-root path, the one place it is named (goal/G49.6).
const SUBJECT = 'spirit/element/joinSteps/script.js';
const FILE = path.join(RUN, SUBJECT);

let J = null;
// THE STEPS, AS THIS MODULE IS HANDED THEM (goal/G49.37: they left join.json for the join list's own list, spirit/element/joinList/
// script.js; this module is pure and only decides over the steps it is given): the join list's two, as they stand there.
const MANIFEST = [
  { until: 'email', name: 'Join', icon: '✉️', text: 'Join a relay with your email, or add your email to the relay you are on.' },
  { until: 'contact', name: 'Find someone', icon: '🔍', optional: true, text: 'Find someone on the network and add them. You can skip this.' },
];
const FACE = [{ until: 'face', name: 'Your face' }, { until: 'opened', name: 'Open it' }];
const STEPS = MANIFEST.concat(FACE);
const facts = function (o) { return Object.assign({ seated: false, relayUrl: '', contact: false, face: '', faceUrl: '', opened: false }, o || {}); };
const nameOf = function (s) { return s ? s.name : null; };

test.run('it runs on a window of its own and places itself at spirit.element.joinSteps', 0.2, function () {
  const win = { Array: Array, JSON: JSON, String: String };
  win.window = win;
  win.spirit = {};
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit, null, { window: win, real: [SUBJECT] });
  win.spirit.requireScript(SUBJECT);
  // goal/G49.23: placed on the spirit object itself.
  J = (win.spirit.element || {}).joinSteps;
  return (!!J && ['fromJob', 'done', 'current', 'linkRelay'].every(function (k) { return typeof J[k] === 'function'; })) || false;
}, test.limit.quick);

// fromJob
test.run('fromJob answers the job\'s facts, with whether the face link was opened', 0.2, function () {
  if (!J) return false;
  const f = J.fromJob({ seated: 1, relayUrl: 'https://r.example', contact: 'yes', face: 'f1', faceUrl: 'https://r.example/f1', extra: 'no' }, true);
  return JSON.stringify(f) === JSON.stringify({ seated: true, relayUrl: 'https://r.example', contact: true, face: 'f1', faceUrl: 'https://r.example/f1', opened: true }) || false;
}, test.limit.quick);
test.run('fromJob of no job answers every fact false or empty', 0.2, function () {
  if (!J) return false;
  const f = J.fromJob(null);
  return JSON.stringify(f) === JSON.stringify(facts()) || false;
}, test.limit.quick);

// done: "The node keeps no email since goal/G40.11 (box v24), so a seat is what step 1 ends on."
test.run('the first step, which lasts until email, is done by a seat, because the node keeps no email', 0.2, function () {
  if (!J) return false;
  const one = MANIFEST[0];
  return (one.until === 'email' && J.done(one, facts({ seated: true })) === true && J.done(one, facts()) === false) || false;
}, test.limit.quick);
test.run('each of the steps until contact, face and opened is done by its own fact', 0.2, function () {
  if (!J) return false;
  const bad = [['contact', { contact: true }], ['face', { face: 'f' }], ['opened', { opened: true }]].filter(function (p) {
    const s = { until: p[0] };
    return J.done(s, facts(p[1])) !== true || J.done(s, facts()) !== false;
  });
  return !bad.length || false;
}, test.limit.quick);
test.run('a step with an end it does not know is never done', 0.2, function () {
  if (!J) return false;
  return J.done({ until: 'nothing' }, facts({ seated: true, contact: true, face: 'f', opened: true })) === false || false;
}, test.limit.quick);

// current: "Find someone is optional (box: "it never blocks the steps after it")"
test.run('current answers the first step not done', 0.2, function () {
  if (!J) return false;
  return nameOf(J.current(STEPS, facts())) === 'Join' || false;
}, test.limit.quick);
test.run('Find someone is optional, is never the open step, and never blocks the steps after it', 0.2, function () {
  if (!J) return false;
  const now = J.current(STEPS, facts({ seated: true }));
  return (MANIFEST[1].optional === true && nameOf(now) === 'Your face') || false;
}, test.limit.quick);
test.run('current answers null once every step that counts is done, even with Find someone left undone', 0.2, function () {
  if (!J) return false;
  const now = J.current(STEPS, facts({ seated: true, face: 'f', opened: true }));
  return now === null || false;
}, test.limit.quick);
test.run('current of no list answers null', 0.2, function () {
  if (!J) return false;
  return J.current(null, facts()) === null || false;
}, test.limit.quick);

// linkRelay: goal/G40.11, a relay a row keyed by its ID, its url on its label; goal/G40.10, never the first one listed
const ITEMS = [
  { key: 'first', label: JSON.stringify({ relay: true, url: 'https://first.example' }) },
  { key: 'named', label: JSON.stringify({ relay: true, url: 'https://named.example' }) },
  { key: 'person', label: JSON.stringify({ relay: false, url: 'https://person.example' }) },
  { key: 'broken', label: '{not json' },
];
test.run('linkRelay answers the url of the relay the link names by its key', 0.2, function () {
  if (!J) return false;
  return J.linkRelay('named', ITEMS) === 'https://named.example' || false;
}, test.limit.quick);
test.run('linkRelay answers an empty url for a key no relay is listed under, never the first one listed', 0.2, function () {
  if (!J) return false;
  const got = [J.linkRelay('nobody', ITEMS), J.linkRelay('', ITEMS), J.linkRelay('named', null)];
  return JSON.stringify(got) === JSON.stringify(['', '', '']) || false;
}, test.limit.quick);
test.run('linkRelay answers an empty url for a row that is no relay, or whose label is not JSON', 0.2, function () {
  if (!J) return false;
  const got = [J.linkRelay('person', ITEMS), J.linkRelay('broken', ITEMS)];
  return JSON.stringify(got) === JSON.stringify(['', '']) || false;
}, test.limit.quick);
