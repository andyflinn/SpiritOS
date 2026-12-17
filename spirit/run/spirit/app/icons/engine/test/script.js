'use strict';


const S = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const { providedNode, until } = S.requireScript('spirit/testicle/headLessChrome/script.js');
const limits = S.requireScript('spirit/limits/script.js');

function read(f) { try { return fs.readFileSync(f, 'utf8'); } catch (e) { return null; } }
function json(f) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } }
const bare = function (g) { return String(g || '').replace(/[︎️]/g, ''); };

const W = {};
test.after(function () {
  if (!W.SET || W.kept === undefined) return;
  if (W.kept === null) { try { fs.unlinkSync(W.SET); } catch (e) {  } return; }
  fs.writeFileSync(W.SET, W.kept);
});
const icon = async function (act, args) {
  const r = await fetch(W.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.app.icons.icon.' + act, args: args }) });
  const t = await r.text(); let b = null; try { b = JSON.parse(t); } catch (e) { b = null; }
  return { status: r.status, body: b, text: t };
};
const items = function (r) { return ((r.body && r.body.items) || []).map(function (i) { try { return JSON.parse(i.label); } catch (e) { return null; } }); };

test.run('the provided node is up with Icons switched on', 0.2, async function () {
  W.node = await providedNode({ servers: ['spirit.app.icons'] });
  W.up = !!(W.node.up && W.node.root);
  return W.up || false;
}, test.limit.slow, { why: 'it waits for the Icons verbs on the provided node' });
test.run('the system set is read, and twelve glyphs it does not hold are found', 0.2, function () {
  if (!W.up) return false;
  const run = path.join(W.node.root, 'spirit', 'run');
  W.SET = path.join(run, 'spirit', 'state', 'app', 'icons', 'data', 'iconSet.json');
  W.kept = fs.existsSync(W.SET) ? read(W.SET) : null;
  try { fs.unlinkSync(W.SET); } catch (e) {  }
  W.SYSTEM = path.join(run, 'spirit', 'iconSet.json');
  W.system = json(W.SYSTEM) || {};
  W.systemText = read(W.SYSTEM);
  const known = Object.keys(W.system).map(bare);
  const fresh = [];
  for (let cp = 0x1F300; cp <= 0x1FAFF && fresh.length < 20; cp++) { const g = String.fromCodePoint(cp); if (/\p{Extended_Pictographic}/u.test(g) && known.indexOf(g) === -1) fresh.push(g); }
  W.fresh = fresh;
  W.sys = Object.keys(W.system)[0];
  W.glyphs = fresh.length >= 12 && !!W.sys;
  return W.glyphs || false;
}, test.limit.quick);
test.run('spirit.app.icons.icon.search answers', 0.2, async function () {
  if (!W.glyphs) return false;
  W.ready = !!(await until(function () { return icon('search', { text: '' }).then(function (r) { return r.status === 200; }); }, 20000));
  return W.ready || false;
}, test.limit.slow, { why: 'the first call starts the app, which takes past a second on Windows' });

test.run('with no own set, search answers the system set, its first glyph among it', 0.2, async function () {
  if (!W.ready) return false;
  const all = W.all = await icon('search', { text: '' });
  const shown = items(all).map(function (r) { return r && r.glyph; });
  return all.status === 200 && shown.indexOf(W.sys) !== -1 ? true : false;
}, test.limit.slow, { why: 'it searches the whole system set, some 800 glyphs, near a second on Windows' });
test.run('each item\'s label is a row holding a glyph and its keywords', 0.2, function () {
  if (!W.all) return false;
  const all = W.all;
  return items(all).every(function (r) { return r && typeof r.glyph === 'string' && Array.isArray(r.keywords); }) || false;
}, test.limit.quick);
test.run('get answers a system icon with its keywords', 0.2, async function () {
  if (!W.ready) return false;
  const sys = W.sys;
  const g1 = await icon('get', { glyph: sys });
  return g1.status === 200 && g1.body && g1.body.row && g1.body.row.glyph === sys && JSON.stringify(g1.body.row.keywords) === JSON.stringify(W.system[sys]) ? true : false;
}, test.limit.quick);
test.run('get of an icon not there answers with row left out', 0.2, async function () {
  if (!W.ready) return false;
  const g0 = await icon('get', { glyph: W.fresh[11] });
  return g0.status === 200 && g0.body && typeof g0.body === 'object' && !('row' in g0.body) ? true : false;
}, test.limit.quick);
test.run('search by a keyword of the first system glyph finds that glyph', 0.2, async function () {
  if (!W.ready) return false;
  const kw = (W.system[W.sys] || [])[0];
  const byWord = await icon('search', { text: String(kw || '') });
  return !!kw && items(byWord).some(function (r) { return r && r.glyph === W.sys; }) ? true : false;
}, test.limit.quick);
test.run('none of these reads wrote spirit/state/app/icons/data/iconSet.json', 0.2, function () {
  if (!W.ready) return false;
  return !fs.existsSync(W.SET) || false;
}, test.limit.quick);

test.run('add answers added', 0.2, async function () {
  if (!W.ready) return false;
  const a1 = await icon('add', { glyph: W.fresh[0], keywords: JSON.stringify(['first', 'one']) });
  W.s1 = json(W.SET) || {};
  return a1.status === 200 && a1.body && a1.body.added === true ? true : false;
}, test.limit.quick);
test.run('the set holds the new glyph with its keywords', 0.2, function () {
  if (!W.s1) return false;
  return JSON.stringify(W.s1[W.fresh[0]]) === '["first","one"]' || false;
}, test.limit.quick);
test.run('the new glyph is first in the set', 0.2, function () {
  if (!W.s1) return false;
  return Object.keys(W.s1)[0] === W.fresh[0] || false;
}, test.limit.quick);
test.run('every system icon is in it', 0.2, function () {
  if (!W.s1) return false;
  const lost = Object.keys(W.system).filter(function (g) { return !(g in W.s1); });
  return !lost.length || false;
}, test.limit.quick);
test.run('spirit/iconSet.json is not written', 0.2, function () {
  if (!W.ready) return false;
  return read(W.SYSTEM) === W.systemText || false;
}, test.limit.quick);
test.run('no half-written file is left beside the set', 0.2, function () {
  if (!W.ready) return false;
  return !fs.existsSync(W.SET + '.tmp') || false;
}, test.limit.quick);

test.run('a second add of the same glyph answers added false and names it', 0.2, async function () {
  if (!W.ready) return false;
  W.t1 = read(W.SET);
  const d1 = await icon('add', { glyph: W.fresh[0], keywords: JSON.stringify(['again']) });
  return d1.status === 200 && d1.body && d1.body.added === false && d1.body.known === W.fresh[0] ? true : false;
}, test.limit.quick);
test.run('a system icon spelled with or without its invisible selector is the same icon', 0.2, async function () {
  if (!W.ready) return false;
  const sys = W.sys;
  const withSel = sys.indexOf('️') === -1 ? sys + '️' : bare(sys);
  const d2 = await icon('add', { glyph: withSel, keywords: JSON.stringify(['spelled']) });
  return d2.body && d2.body.added === false ? true : false;
}, test.limit.quick);
test.run('a duplicate add does not write the set', 0.2, function () {
  if (!W.ready) return false;
  return read(W.SET) === W.t1 || false;
}, test.limit.quick);

test.run('set writes the new keywords', 0.2, async function () {
  if (!W.ready) return false;
  const c1 = await icon('set', { glyph: W.fresh[0], keywords: JSON.stringify(['changed']) });
  return c1.body && c1.body.changed === true && JSON.stringify((json(W.SET) || {})[W.fresh[0]]) === '["changed"]' ? true : false;
}, test.limit.quick);
test.run('set of an icon not there changes nothing and adds nothing', 0.2, async function () {
  if (!W.ready) return false;
  const t2 = read(W.SET);
  const c0 = await icon('set', { glyph: W.fresh[10], keywords: JSON.stringify(['nobody']) });
  return c0.body && c0.body.changed === false && !('row' in c0.body) && read(W.SET) === t2 ? true : false;
}, test.limit.quick);
test.run('delete takes it out of the set', 0.2, async function () {
  if (!W.ready) return false;
  const x1 = await icon('delete', { glyph: W.fresh[0] });
  return x1.body && x1.body.deleted === true && !(W.fresh[0] in (json(W.SET) || {})) ? true : false;
}, test.limit.quick);
test.run('delete of an icon not there changes nothing', 0.2, async function () {
  if (!W.ready) return false;
  const t3 = read(W.SET);
  const x0 = await icon('delete', { glyph: W.fresh[10] });
  return x0.body && x0.body.deleted === false && !('glyph' in x0.body) && read(W.SET) === t3 ? true : false;
}, test.limit.quick);
test.run('a system icon is deleted from the own set; the system set keeps it', 0.2, async function () {
  if (!W.ready) return false;
  const xs = await icon('delete', { glyph: W.sys });
  return xs.body && xs.body.deleted === true && !(W.sys in (json(W.SET) || {})) && read(W.SYSTEM) === W.systemText ? true : false;
}, test.limit.quick);

test.run('each of eight adds sent at once answers added', 0.2, async function () {
  if (!W.ready) return false;
  const eight = W.eight = W.fresh.slice(1, 9);
  const answers = await Promise.all(eight.map(function (g, i) { return icon('add', { glyph: g, keywords: JSON.stringify(['at', 'once' + i]) }); }));
  W.s8 = json(W.SET);
  return answers.every(function (r) { return r.body && r.body.added === true; }) || false;
}, test.limit.slow, { why: 'it sends eight adds to the node at once' });
test.run('all eight are in the set, none lost to another\'s write', 0.2, function () {
  if (!W.eight) return false;
  const s8 = W.s8;
  return !!s8 && W.eight.every(function (g) { return g in s8; }) ? true : false;
}, test.limit.quick);
test.run('the rest of the set stands, and the file is whole JSON', 0.2, function () {
  if (!W.eight) return false;
  const s8 = W.s8;
  return !!s8 && Object.keys(W.system).filter(function (g) { return g !== W.sys; }).every(function (g) { return g in s8; }) ? true : false;
}, test.limit.quick);

const streamedJob = function (id) { return S.requireScript('spirit/testicle/jobStream/script.js').jobOf(W.node.base, id); };
test.run('the job spirit.app.icons is there', 0.2, async function () {
  if (!W.ready) return false;
  W.j = await streamedJob('spirit.app.icons');
  return !!W.j && W.j.module === 'spirit.app.icons' ? true : false;
}, test.limit.slow, { why: 'it reads the job stream of the node' });
test.run('the job holds a row a run published, the moment the add has answered', 0.2, function () {
  if (!W.eight) return false;
  const j = W.j, eight = W.eight;
  const last = JSON.stringify(j && (j.app || j.data || {}));
  return !!j && last.indexOf(eight[eight.length - 1]) !== -1 || !!j && eight.some(function (g) { return last.indexOf(g) !== -1; }) ? true : false;
}, test.limit.quick);

const refusedCall = async function (act, a) {
  if (!W.ready) return false;
  if (W.t4 === undefined) W.t4 = read(W.SET);
  const r = await icon(act, a);
  return r.status >= 400 && r.status < 500 ? true : false;
};
const F = function (i) { return (W.fresh || [])[i]; };
test.run('the old verb icon, asked with an op, is refused', 0.2, async function () {
  if (!W.ready) return false;
  const r = await fetch(W.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.app.icons.icon', args: { op: 'search', text: '' } }) });
  return r.status >= 400 && r.status < 500 ? true : false;
}, test.limit.quick);
test.run('an add with an op among its arguments is refused', 0.2, function () { return refusedCall('add', { op: 'add', glyph: F(12) || 'x' }); }, test.limit.quick);
test.run('an add with no glyph is refused', 0.2, function () { return refusedCall('add', {}); }, test.limit.quick);
test.run('an add with an empty glyph is refused', 0.2, function () { return refusedCall('add', { glyph: '' }); }, test.limit.quick);
test.run('an add with a glyph of spaces is refused', 0.2, function () { return refusedCall('add', { glyph: '   ' }); }, test.limit.quick);
test.run('an add with a glyph that is a number is refused', 0.2, function () { return refusedCall('add', { glyph: 5 }); }, test.limit.quick);
test.run('an add with keywords that are no list is refused', 0.2, function () { return refusedCall('add', { glyph: F(11), keywords: '"not a list"' }); }, test.limit.quick);
test.run('an add with keywords that are numbers is refused', 0.2, function () { return refusedCall('add', { glyph: F(11), keywords: JSON.stringify([1, 2]) }); }, test.limit.quick);
test.run('an add with an argument it does not name is refused', 0.2, function () { return refusedCall('add', { glyph: F(11), extra: true }); }, test.limit.quick);
test.run('a delete with no glyph is refused', 0.2, function () { return refusedCall('delete', {}); }, test.limit.quick);
test.run('a set with no glyph is refused', 0.2, function () { return refusedCall('set', { keywords: JSON.stringify(['x']) }); }, test.limit.quick);
test.run('after the refused calls the set is as it was', 0.2, async function () {
  if (!W.ready) return false;
  return read(W.SET) === W.t4 || false;
}, test.limit.quick);

test.run('a search of 4000 icons answers some, and more', 0.2, async function () {
  if (!W.ready) return false;
  const big = {};
  for (let i = 0; i < 4000; i++) big[String.fromCodePoint(0x10000 + i)] = ['many' + i, 'words' + i];
  fs.writeFileSync(W.SET, JSON.stringify(big));
  const cut = W.cut = await icon('search', { text: '' });
  return cut.status === 200 && cut.body && cut.body.more === true && items(cut).length > 0 && items(cut).length < 4000 ? true : false;
}, test.limit.quick);
test.run('the answer to the search of 4000 icons fits within one answer\'s size limit', 0.2, function () {
  if (!W.cut) return false;
  return Buffer.byteLength(W.cut.text) <= limits.ANSWER_MAX || false;
}, test.limit.quick);
