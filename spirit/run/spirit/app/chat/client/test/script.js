'use strict';
require('../../../../script.js');


const S = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const PAGE_LOAD = require(path.join(RUN, 'spirit', 'script.js')).requireScript('spirit/testicle/headLessChrome/script.js');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(__dirname, '..', 'script.js');
const SPIRIT_DATA = path.join(RUN, 'spirit', 'client', 'script.js');

const PEER = 'Ab+c/DeF0123456789abcdefghijklmnopqrstuvwxy=';
const OTHER = 'Zz+y/XwV9876543210zyxwvutsrqponmlkjihgfedcb=';
const HOME = 'Hh+o/MeN0de0123456789abcdefghijklmnopqrstu=';

function world() {
  const win = { JSON: JSON, Object: Object, Array: Array, String: String, Number: Number, Map: Map, Math: Math, unescape: unescape, encodeURIComponent: encodeURIComponent };
  win.window = win;
  win.spirit = {};
  vm.createContext(win);
  const D = PAGE_LOAD.runAsPage(SPIRIT_DATA, win);
  PAGE_LOAD.pageSpirit(win.spirit, { 'spirit/client/script.js': D });
  PAGE_LOAD.runAsPage(FILE, win);
  let n = 0;
  return { win: win, D: D, C: (((win.spirit || {}).app || {}).chat || {}).client,
    job: function (line, module) { D.takeJob({ id: 'j' + (++n), module: module || 'spirit.app.chat', data: {}, app: { line: line } }, HOME); } };
}
const line = function (peer, sent, seq, created, text) { return { peer: peer, sent: sent, seq: seq, created: Date.parse(created), text: text, received: 0, re: { writer: '', seq: 0 }, refused: '' }; };

const X = { w: null, told: [], off: null };

test.run('it makes the spirit.app.chat branch in the store, its reads at its client, spirit.app.chat.client', 0.2, function () {
  X.w = world();
  const w = X.w;
  return !!w.C && typeof w.C.lines === 'function' ? true : false;
}, test.limit.quick);
test.run('it makes no chatClerver branch in the store', 0.2, function () {
  if (!X.w) return false;
  return !(X.w.D && X.w.D.chatClerver) && !((X.w.win.spirit || {}).app || {}).chatClerver ? true : false;
}, test.limit.quick);

test.run('both lines are kept under the peer, oldest first', 0.2, function () {
  const w = X.w;
  if (!w || !w.C) return false;
  X.off = w.C.published(function (peer, l, fresh) { X.told.push({ peer: peer, seq: l.seq, fresh: fresh }); });
  w.job(line(PEER, 1, 1, '2026-11-09T10:00:00.000Z', 'zz one'));
  w.job(line(PEER, 0, 1, '2026-11-09T10:01:00.000Z', 'zz an answer'));
  const kept = w.C.lines(PEER);
  return kept.length === 2 && kept[0].text === 'zz one' && kept[1].text === 'zz an answer' ? true : false;
}, test.limit.quick);
test.run('line finds one kept line by its peer, sent and seq', 0.2, function () {
  const w = X.w;
  if (!w || !w.C) return false;
  return !!w.C.line(PEER, 0, 1) && w.C.line(PEER, 0, 1).text === 'zz an answer' ? true : false;
}, test.limit.quick);
test.run('its readers are told, after it is kept, and told it is fresh', 0.2, function () {
  if (!X.w || !X.w.C) return false;
  return X.told.length === 2 && X.told[0].fresh === true ? true : false;
}, test.limit.quick);
test.run('the same line again is told, not fresh, and kept once', 0.2, function () {
  const w = X.w;
  if (!w || !w.C) return false;
  w.job(line(PEER, 1, 1, '2026-11-09T10:00:00.000Z', 'zz one'));
  return X.told.length === 3 && X.told[2].fresh === false && w.C.lines(PEER).length === 2 ? true : false;
}, test.limit.quick);
test.run('a reader that went is told nothing more', 0.2, function () {
  const w = X.w;
  if (!w || !w.C || !X.off) return false;
  X.off();
  w.job(line(PEER, 1, 2, '2026-11-09T10:02:00.000Z', 'zz two'));
  return X.told.length === 3 ? true : false;
}, test.limit.quick);

test.run('a line in another job\'s publish is never kept as a chat line', 0.2, function () {
  const w = X.w;
  if (!w || !w.C) return false;
  w.job(line(PEER, 1, 9, '2026-11-09T11:00:00.000Z', 'zz not chat'), 'spirit.app.desk');
  return !w.C.line(PEER, 1, 9) ? true : false;
}, test.limit.quick);
test.run('a line under the old name spirit.app.chatClerver is never kept either', 0.2, function () {
  const w = X.w;
  if (!w || !w.C) return false;
  w.job(line(PEER, 1, 9, '2026-11-09T11:00:00.000Z', 'zz old name'), 'spirit.app.chatClerver');
  return !w.C.line(PEER, 1, 9) ? true : false;
}, test.limit.quick);
test.run('a line with no peer is not kept', 0.2, function () {
  const w = X.w;
  if (!w || !w.C) return false;
  w.job(line('', 1, 5, '2026-11-09T11:00:00.000Z', 'zz nobody'));
  return w.C.lines('').length === 0 ? true : false;
}, test.limit.quick);
test.run('each peer\'s lines are its own', 0.2, function () {
  const w = X.w;
  if (!w || !w.C) return false;
  w.job(line(OTHER, 1, 1, '2026-11-09T12:00:00.000Z', 'zz other'));
  return w.C.lines(OTHER).length === 1 && w.C.lines(PEER).every(function (l) { return l.text !== 'zz other'; }) ? true : false;
}, test.limit.quick);

test.run('the row of a chat is kept by its peer', 0.2, function () {
  const w = X.w;
  if (!w || !w.C) return false;
  w.C.keepChats({ items: [{ key: PEER, label: JSON.stringify({ peer: PEER, created: Date.parse('2026-11-09T10:02:00.000Z'), sent: 1, seq: 2, unanswered: 0 }) }, { key: OTHER, label: 'not json' }] });
  return !!w.C.chat(PEER) && w.C.chat(PEER).seq === 2 ? true : false;
}, test.limit.quick);
test.run('a row whose label is no record is not kept', 0.2, function () {
  const w = X.w;
  if (!w || !w.C) return false;
  return w.C.chat(OTHER) === null ? true : false;
}, test.limit.quick);
test.run('its lines live on a branch of spirit.app.chat, named so', 0.2, function () {
  const w = X.w;
  if (!w || !w.C) return false;
  return (/(^|\/)spirit\.app\.chat(\/|$)/).test(String(w.C.branch)) && !/chatClerver/.test(String(w.C.branch)) ? true : false;
}, test.limit.quick);
