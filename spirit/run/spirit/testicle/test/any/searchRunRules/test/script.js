'use strict';
const SPIRIT = spirit;


const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/searchRunRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/searchRunRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }

const verb = function (name) { return plant('spirit/zz/' + name + '.search.json', JSON.stringify({ description: 'planted', request: 'spirit/type/object/textAsk/script.js', reply: 'spirit/type/object/grantPage/script.js' })); };
verb('keeps'); verb('drops'); verb('empty');
const ROWS = [{ key: 'a', label: '{}' }, { key: 'b', label: '{}' }, { key: 'c', label: '{}' }];
function answer(which, plain, body) {
  const name = String(body.call).split('.').slice(-2)[0];
  const words = !!(body.args && body.args.text);
  let items = ROWS;
  if (which.indexOf(name) === -1) return { status: 404, text: '{}' };
  if (!plain && name === 'drops' && words) items = [];
  if (!plain && name === 'empty') items = [];
  return { status: 200, text: JSON.stringify({ items: items, more: false }) };
}
function standIn(which, plain) {
  return new Promise(function (resolve) {
    const server = require('http').createServer(function (req, res) {
      let got = '';
      req.on('data', function (c) { got += c; });
      req.on('end', function () {
        let body = {};
        try { body = JSON.parse(got || '{}'); } catch (e) { body = {}; }
        const a = answer(which, plain, body);
        res.writeHead(a.status, { 'content-type': 'application/json' });
        res.end(a.text);
      });
    });
    server.listen(0, '127.0.0.1', function () { resolve(server); });
  });
}
const RULE_DROPPED = 'every search answers as many rows for words that fit nothing as for no words: the words only rank';
const RULE_JUDGED = 'every search was judged: none refused, none without a row on the node';
async function verdict(which, title, plain) {
  const server = await standIn(which, plain);
  const port = server.address().port;
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function () {}, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  const write = process.stderr.write;
  process.stderr.write = function () { return true; };
  try {
    RULE.checks('', { test: T, run: PLANT, spirit: SPIRIT, node: { node: { up: true, planted: true, base: 'http://127.0.0.1:' + port, port: port } } });
    for (const t of kept) {
      let v = null;
      try { v = (await t.body()) === true; } catch (e) { v = null; }
      if (t.title === title) return v;
    }
    return null;
  } finally { process.stderr.write = write; await new Promise(function (r) { server.close(function () { r(); }); }); }
}
test.run('it hands out appliesTo, its resource node, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'node' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('searches that answer the same count with and without words keep the first rule', 0.4, async function () {
  return (await verdict(['keeps'], RULE_DROPPED)) === true;
}, test.limit.quick);
test.run('a search that answers fewer rows with words is red on the first rule', 0.4, async function () {
  return (await verdict(['keeps', 'drops'], RULE_DROPPED)) === false;
}, test.limit.quick);
test.run('a search the node refuses is red on the second rule: never green on nothing', 0.4, async function () {
  return (await verdict(['keeps', 'drops'], RULE_JUDGED)) === false;
}, test.limit.quick);
test.run('a search with no row on the node is red on the second rule', 0.4, async function () {
  return (await verdict(['keeps', 'drops', 'empty'], RULE_JUDGED)) === false;
}, test.limit.quick);
test.run('every search answering the same rows with and without words keeps both rules', 0.4, async function () {
  return (await verdict(['keeps', 'drops', 'empty'], RULE_JUDGED, true)) === true && (await verdict(['keeps', 'drops', 'empty'], RULE_DROPPED, true)) === true;
}, test.limit.quick);
