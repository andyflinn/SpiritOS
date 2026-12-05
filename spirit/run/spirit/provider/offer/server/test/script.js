'use strict';

// spirit/run/spirit/provider/offer/server/test/script.js
// The tests of spirit/provider/offer/server/script.js, and of no other module (spec: ./script.md). Its own test, owed since goal/G49.47.
// THE spirit.provider.offer BRANCH'S NODE WORK (goal/G49.47, box v18; the box, point 8: one default per api). In node, on a root of
// its own in the temp folder holding one api.

const S = require('../../../../script.js');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const fs = require('fs');
const path = require('path');
const tempFolder = S.requireScript('spirit/tempFolder/script.js').tempFolder;
const P = S.requireScript('spirit/provider/server/script.js');
const O = S.requireScript('spirit/provider/offer/server/script.js');
const API = 'spirit/api/zzapi';
const W = { root: '', news: [], v: null, provider: '', one: '', two: '' };
test.after(function () { try { fs.rmSync(W.root, { recursive: true, force: true }); } catch (e) { /* a door still closing */ } });
const node = function () { return { rootDir: W.root, authVerb: function (fn) { return fn; }, jobs: { ownJob: function () {}, ownNews: function (job, kind, data) { W.news.push({ job: job, data: data }); } } }; };
const ask = function (verb, a) { return W.v[verb].handler(a || {}); };
const isDefault = function (id) { return ask('get', { id: id })['default']; };
test.run('verbs answers search, get, add, set and delete, and JOB names the branch', 0.2, function () {
  W.root = tempFolder('spirit/provider/offer/server/test/root');
  fs.mkdirSync(path.join(W.root, API, 'proxy'), { recursive: true });
  fs.writeFileSync(path.join(W.root, API, 'proxy', 'settings.json'), '{}');
  const providers = P.verbs(node());
  W.provider = providers.add.handler({ icon: 'a', label: 'zhost', url: 'http://x/v1' }).id;
  W.v = O.verbs(node());
  return (Object.keys(W.v).sort().join(',') === 'add,delete,get,search,set' && O.JOB === 'spirit.provider.offer' && !!W.provider) || false;
}, test.limit.quick);
test.run('an api\'s first row is its default', 0.2, function () {
  W.one = ask('add', { api: API, provider: W.provider, icon: 'a', label: 'zone' }).id;
  return (!!W.one && isDefault(W.one) === true) || false;
}, test.limit.quick);
test.run('marking a second row moves the default to it', 0.2, function () {
  W.two = ask('add', { api: API, provider: W.provider, icon: 'a', label: 'ztwo' }).id;
  const before = isDefault(W.two);
  ask('set', { id: W.two, default: true });
  return (!!W.two && before === false && isDefault(W.two) === true && isDefault(W.one) === false) || false;
}, test.limit.quick);
test.run('the default row is not unmarked while its api has other rows', 0.2, function () {
  return (ask('set', { id: W.two, default: false }).refusal === 'default-needed' && isDefault(W.two) === true) || false;
}, test.limit.quick);
test.run('the default row is not deleted while its api has other rows', 0.2, function () {
  return (ask('delete', { id: W.two }).refusal === 'default-needed' && isDefault(W.two) === true) || false;
}, test.limit.quick);
test.run('a row for an api that is no folder is refused', 0.2, function () {
  return ask('add', { api: 'spirit/api/zznone', provider: W.provider, icon: 'a', label: 'z' }).refusal === 'no-such-branch' || false;
}, test.limit.quick);
test.run('a row naming a provider that is not there is refused', 0.2, function () {
  return ask('add', { api: API, provider: 'nobody', icon: 'a', label: 'z' }).refusal === 'bad-request' || false;
}, test.limit.quick);
test.run('search is narrowed by api and by provider', 0.2, function () {
  return (ask('search', { api: API, provider: W.provider }).items.length === 2 && ask('search', { api: 'spirit/api/zznone' }).items.length === 0 && ask('search', { provider: 'nobody' }).items.length === 0) || false;
}, test.limit.quick);
test.run('a deleted row is told gone on the branch\'s job, as shown draws it', 0.2, function () {
  W.news.length = 0;
  ask('delete', { id: W.one });
  const n = W.news.filter(function (x) { return x.job === O.JOB && x.data.row.id === W.one; })[0];
  return (!!n && n.data.gone === true && n.data.row['default'] === false && JSON.stringify(O.shown({ id: 'i', api: 'a', provider: 'p', icon: 'x', label: 'l', default: 1, settings: 'no json' })) === JSON.stringify({ id: 'i', api: 'a', provider: 'p', icon: 'x', label: 'l', default: true, settings: {} })) || false;
}, test.limit.quick);
