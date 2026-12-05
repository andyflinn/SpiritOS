'use strict';

// spirit/run/spirit/provider/server/test/script.js
// The tests of spirit/provider/server/script.js, and of no other module (spec: ./script.md). Its own test, owed since goal/G49.47.
// THE spirit.provider BRANCH'S NODE WORK (goal/G49.47, box v18; the box, points 9, 10, 15).

const S = require('../../../script.js');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const fs = require('fs');
const tempFolder = S.requireScript('spirit/tempFolder/script.js').tempFolder;
const nodeStore = S.requireScript('spirit/nodeStore/script.js');
const P = S.requireScript('spirit/provider/server/script.js');
const KEY = 'sk-server-red-0123456789';
const W = { root: '', news: [], v: null, id: '' };
test.after(function () { try { fs.rmSync(W.root, { recursive: true, force: true }); } catch (e) { /* a door still closing */ } });
const node = function () { return { rootDir: W.root, authVerb: function (fn) { return fn; }, jobs: { ownJob: function () {}, ownNews: function (job, kind, data) { W.news.push({ job: job, kind: kind, data: data }); } } }; };
const ask = function (verb, a) { return W.v[verb].handler(a || {}); };
const secretsHeld = function () { return nodeStore.open(W.root).providers.get(W.id).secrets; };

test.run('verbs answers search, get, add, set and delete', 0.2, function () {
  W.root = tempFolder('spirit/provider/server/test/root');
  W.v = P.verbs(node());
  return Object.keys(W.v).sort().join(',') === 'add,delete,get,search,set' || false;
}, test.limit.quick);
test.run('add answers a new id, and get the row with its secret named, never shown', 0.2, function () {
  W.id = ask('add', { icon: 'a', label: 'zone', url: 'http://x/v1', secrets: { key: KEY } }).id;
  const g = ask('get', { id: W.id });
  return (!!W.id && g.label === 'zone' && g.secretsSet.join() === 'key' && JSON.stringify(g).indexOf(KEY) === -1) || false;
}, test.limit.quick);
test.run('the row is told on the branch\'s job, without the secret', 0.2, function () {
  return (W.news.length === 1 && W.news[0].job === 'spirit.provider' && W.news[0].data.row.id === W.id && W.news[0].data.gone === false && JSON.stringify(W.news).indexOf(KEY) === -1) || false;
}, test.limit.quick);
test.run('search finds it by its words, without the secret', 0.2, function () {
  const r = ask('search', { text: 'zone' });
  return (r.items.length === 1 && r.items[0].key === W.id && r.more === false && JSON.stringify(r).indexOf(KEY) === -1) || false;
}, test.limit.quick);
test.run('a set that names no secret and no new url keeps the secrets', 0.2, function () {
  ask('set', { id: W.id, label: 'ztwo', url: 'http://x/v1/' });
  return (ask('get', { id: W.id }).secretsSet.join() === 'key') || false;
}, test.limit.quick);
test.run('a changed url drops the secrets', 0.2, function () {
  ask('set', { id: W.id, url: 'http://elsewhere/v1' });
  return (ask('get', { id: W.id }).secretsSet.length === 0 && secretsHeld() === '{}') || false;
}, test.limit.quick);
test.run('a secret name that is no word is refused', 0.2, function () {
  return ask('set', { id: W.id, secrets: { 'no word': 'v' } }).refusal === 'bad-request' || false;
}, test.limit.quick);
test.run('listed is false for an api with no default pairing, and true once changed is told of one', 0.2, function () {
  const before = P.listed('spirit.api.openaiChat.complete');
  nodeStore.open(W.root).offers.add({ id: 'O1', api: 'spirit/api/openaiChat', provider: W.id, icon: 'a', label: 'a', default: 1, settings: '{}' });
  P.changed();
  return (before === false && P.listed('spirit.api.openaiChat.complete') === true) || false;
}, test.limit.quick);
test.run('delete is refused while a pairing names the provider', 0.2, function () {
  return (ask('delete', { id: W.id }).refusal === 'provider-in-use' && !!nodeStore.open(W.root).providers.get(W.id)) || false;
}, test.limit.quick);
test.run('once none does, it is deleted and told as gone', 0.2, function () {
  nodeStore.open(W.root).offers.del('O1');
  const r = ask('delete', { id: W.id });
  const last = W.news[W.news.length - 1];
  return (r.id === W.id && ask('get', { id: W.id }).refusal === 'no-such-provider' && last.data.gone === true) || false;
}, test.limit.quick);
test.run('table makes a new id each time', 0.2, function () {
  const t = P.table(node(), 'zjob');
  const a = t.newId(), b = t.newId();
  return (!!a && a !== b) || false;
}, test.limit.quick);
test.run('relay with no proxy running refuses proxy-down', 0.2, function () {
  const res = { head: 0, body: '', writeHead: function (s) { res.head = s; }, end: function (t) { res.body = String(t); } };
  P.relay('spirit/api/openaiChat', 'models', {}, res);
  return (res.head >= 400 && JSON.parse(res.body).code === 'proxy-down') || false;
}, test.limit.quick);
