'use strict';

const OWNERS = {
  'node.db': 'spirit/nodeStore/script.js',
  'testicle.db': 'spirit/app/testicle/database/script.js',
  'desk.db': 'spirit/app/desk/engine/script.js',
  'chat.db': 'spirit/app/chat/engine/script.js',
  'agent.db': 'spirit/app/agent/engine/script.js',
};
const SELF = 'spirit/testicle/test/any/dbOwnerRules/script.js';

function appliesTo(scriptPath) {
  return /\.js$/.test(String(scriptPath || '')) && !spirit.requireScript('spirit/path/script.js').isSuite(String(scriptPath));
}

function namedDbs(text) {
  const out = [];
  const re = /(['"`])((?:(?!\1)[^\\\n]|\\.)*)\1/g;
  let m;
  while ((m = re.exec(String(text)))) {
    const found = /([A-Za-z0-9_-]+\.db)$/.exec(m[2]);
    if (found && out.indexOf(found[1]) === -1) out.push(found[1]);
  }
  return out;
}

function opens(text) {
  const code = spirit.requireScript('spirit/testicle/test/any/moduleRules/script.js').codeOf(String(text), true);
  return /(?<![\w$])DatabaseSync(?![\w$])/.test(code);
}

function strays(rel, text) {
  const at = String(rel);
  if (at === SELF) return [];
  const owner = Object.keys(OWNERS).some(function (name) { return OWNERS[name] === at; });
  const named = namedDbs(text).filter(function (name) { return OWNERS[name] !== at; });
  return !owner && opens(text) ? named.concat(['DatabaseSync']) : named;
}

function checks(scriptPath, tools) {
  const test = tools.test;
  const fs = require('fs');
  const path = require('path');
  const P = spirit.requireScript('spirit/path/script.js');
  const read = function (rel) { try { return fs.readFileSync(path.join(tools.run, rel), 'utf8'); } catch (e) { return null; } };
  const scripts = function () {
    const out = [];
    (function walk(dir, rel) {
      let names = [];
      try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
      names.forEach(function (d) {
        const r = rel ? rel + '/' + d.name : d.name;
        if (d.isDirectory()) { if (!P.isStateFolder(d.name) && !P.isVendored(r) && r.indexOf(P.STAND_IN) !== 0) walk(path.join(dir, d.name), r); return; }
        if (/\.js$/.test(d.name) && !P.isVendored(r) && !P.isSuite(r)) out.push(r);
      });
    }(path.join(tools.run, 'spirit'), 'spirit'));
    return out;
  };
  const files = function () {
    if (!scriptPath) { const all = scripts(); return all.length ? all : null; }
    const rel = String(scriptPath);
    return read(rel) === null ? null : [rel];
  };
  test.over('a database file is named and opened by its owner script alone: every other script reaches its rows through the owner', 0.8, files, function (rel) {
    const text = read(rel);
    return text !== null && strays(rel, text).length === 0;
  }, test.limit.quick);
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks, namedDbs: namedDbs, opens: opens, strays: strays };
