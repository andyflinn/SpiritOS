'use strict';
const SPIRIT = spirit;


const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const NONE = SPIRIT.requireScript('spirit/testicle/run/none/script.js');
const NODE = SPIRIT.requireScript('spirit/testicle/run/node/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/run/node/test/script';
const PLANT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }
const LOG = plant('zzLog.js', "'use strict';\nmodule.exports = {};\n");
const log = function () { return require(LOG); };
function rule(name, resource, own) {
  return "'use strict';\n" +
    "function checks(p, tools) { (require(" + JSON.stringify(LOG) + ").zzNodeCalls = require(" + JSON.stringify(LOG) + ").zzNodeCalls || []).push({ name: '" + name + "', path: p, node: tools.node });\n" +
    "  tools.test.run('" + name + " said', 0.2, function () { return true; }, tools.test.limit.quick); }\n" +
    "module.exports = { appliesTo: function () { return true; }, resource: '" + resource + "', own: " + own + ", forbids: [], checks: checks };\n";
}
const G = 'spirit/testicle/test/zz/';
plant(G + 'zzShared/script.js', rule('zzShared', 'node', false));
plant(G + 'zzOwn/script.js', rule('zzOwn', 'node', true));
plant(G + 'zzNone/script.js', rule('zzNone', 'none', false));
const LIST = NONE.found(PLANT, function (rel) { return require(path.join(PLANT, rel)); });

function keeper() {
  const kept = [];
  const afters = [];
  const T = {
    limit: test.limit,
    run: function (title, severity, body) { kept.push({ title: title, body: body }); },
    forScript: function (s, fn) { fn(); }, after: function (fn) { afters.push(fn); }, hold: function () {}, release: function () {},
  };
  return { T: T, kept: kept, afters: afters };
}
async function ran(up) {
  log().zzNodeCalls = [];
  const K = keeper();
  const node = { up: up, released: false, release: function () { node.released = true; return Promise.resolve(); } };
  await NODE.main([], { list: LIST, test: K.T, scratch: function () { return Promise.resolve(node); } });
  for (const fn of K.afters) await fn();
  return { kept: K.kept, calls: log().zzNodeCalls, node: node };
}
async function verdict(r, title) { const k = r.kept.filter(function (x) { return x.title === title; }); return k.length === 1 ? (await k[0].body()) === true : null; }

test.run('its node set up and up, its setup step is green by its name', 0.4, async function () {
  return (await verdict(await ran(true), 'the shared scratch node comes up')) === true;
}, test.limit.quick);
test.run('its node not coming up, its setup step is red by its name, and the modules still run', 0.4, async function () {
  const r = await ran(false);
  return ((await verdict(r, 'the shared scratch node comes up')) === false && r.calls.length === 2) || false;
}, test.limit.quick);
test.run('it runs the node modules and no module of another resource', 0.4, async function () {
  const r = await ran(true);
  const names = r.calls.map(function (c) { return c.name; }).sort();
  return names.join() === 'zzOwn,zzShared' || false;
}, test.limit.quick);
test.run('the module sharing the node gets the run\'s node, the one with own true a holder of its own, empty', 0.4, async function () {
  const r = await ran(true);
  const shared = r.calls.filter(function (c) { return c.name === 'zzShared'; })[0];
  const own = r.calls.filter(function (c) { return c.name === 'zzOwn'; })[0];
  return (!!shared && !!own && shared.node.node === r.node && own.node.node === null && own.node.own === true) || false;
}, test.limit.quick);
test.run('its node is let go once the run ends', 0.4, async function () {
  return (await ran(true)).node.released === true;
}, test.limit.quick);
