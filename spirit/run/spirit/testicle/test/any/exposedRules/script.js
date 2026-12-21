'use strict';

const CORE = 'spirit/script.js';
const NAME = /^[A-Za-z_$][\w$]*/;
const REQ = /((?:[A-Za-z_$][\w$]*\s*\.\s*)*)requireScript\s*\(\s*(['"])(spirit\/[^'"\s]+)\2\s*\)/g;

function appliesTo(scriptPath) {
  return /\.js$/.test(String(scriptPath || ''));
}

function codeOf(text, bare) {
  return spirit.requireScript('spirit/testicle/test/any/moduleRules/script.js').codeOf(String(text), !!bare);
}

function after(code, at, strung) {
  const rest = code.slice(at);
  const dot = /^\s*\.\s*([A-Za-z_$][\w$]*)/.exec(rest);
  if (dot) return { name: dot[1] };
  const quoted = /^\s*\[\s*(['"])([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*)\1\s*\]/.exec(/^\s*\[\s*['"]/.test(rest) ? String(strung || code).slice(at) : '');
  if (quoted) return { name: quoted[2] };
  if (/^\s*\[/.test(rest)) return { computed: true };
  return null;
}

function holderBefore(code, at) {
  const before = code.slice(Math.max(0, at - 200), at);
  const one = /(?:^|[^\w$.])([A-Za-z_$][\w$]*)\s*=\s*(?:await\s+)?(?:Promise\s*\.\s*resolve\s*\(\s*)?$/.exec(before);
  if (one) return { holder: one[1] };
  const many = /\{([^{}]*)\}\s*=\s*(?:await\s+)?$/.exec(before);
  if (many) return { names: many[1].split(',').map(function (p) { const m = NAME.exec(p.trim()); return m ? m[0] : ''; }).filter(Boolean) };
  return null;
}

function boundOnce(code, name) {
  const n = name.replace(/\$/g, '\\$');
  const declared = (code.match(new RegExp('(?:const|let|var)\\s+' + n + '(?![\\w$])', 'g')) || []).length;
  const assigned = new RegExp('(?<![\\w$.])' + n + '\\s*=(?!=)').test(code.replace(new RegExp('(?:const|let|var)\\s+' + n + '\\s*=', 'g'), ''));
  const param = new RegExp('function\\s*[\\w$]*\\s*\\([^)]*(?<![\\w$])' + n + '(?![\\w$])[^)]*\\)|\\(([^()]*,\\s*)?' + n + '(\\s*,[^()]*)?\\)\\s*=>|(?<![\\w$.])' + n + '\\s*=>').test(code);
  return declared === 1 && !assigned && !param;
}

function onlyBinding(code, name) {
  return boundOnce(code, name) && new RegExp('(?:const)\\s+' + name.replace(/\$/g, '\\$') + '(?![\\w$])').test(code);
}

function isScriptAt(run, segs) {
  return require('fs').existsSync(require('path').join(run, 'spirit', segs.join('/'), 'script.js'));
}

function chainUse(run, segs, computed) {
  let k = 0;
  for (let i = segs.length; i >= 1; i -= 1) if (isScriptAt(run, segs.slice(0, i))) { k = i; break; }
  const path = k ? 'spirit/' + segs.slice(0, k).join('/') + '/script.js' : CORE;
  if (k < segs.length && require('fs').existsSync(require('path').join(run, 'spirit', segs.slice(0, k + 1).join('/')))) return null;
  if (k < segs.length) return { path: path, name: segs[k] };
  return computed ? { path: path, computed: true } : null;
}

function spiritHolders(code) {
  const out = ['spirit'];
  const re = /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:(?:window|globalThis|root|self)\s*\.\s*)?spirit\s*[;,\n)]/g;
  let m;
  while ((m = re.exec(code))) if (out.indexOf(m[1]) === -1 && boundOnce(code, m[1])) out.push(m[1]);
  return out;
}

function usesOf(text, run) {
  const code = codeOf(text);
  const bare = codeOf(text, true);
  const uses = [];
  const holders = [];
  let m;
  REQ.lastIndex = 0;
  while ((m = REQ.exec(code))) {
    const path = m[3];
    const next = after(bare, m.index + m[0].length, code);
    if (next) uses.push(Object.assign({ path: path }, next));
    const held = next || /^\s*\(/.test(bare.slice(m.index + m[0].length)) ? null : holderBefore(bare, m.index);
    if (held && held.holder && onlyBinding(bare, held.holder)) holders.push({ name: held.holder, path: path });
    if (held && held.names) held.names.forEach(function (n) { uses.push({ path: path, name: n }); });
  }
  holders.forEach(function (h) {
    const re = new RegExp('(?<![\\w$.])' + h.name.replace(/\$/g, '\\$') + '(?![\\w$])', 'g');
    let u;
    while ((u = re.exec(bare))) {
      const next = after(bare, u.index + u[0].length, code);
      if (next && next.name !== 'then') uses.push(Object.assign({ path: h.path }, next));
    }
  });
  const planted = [];
  spiritHolders(bare).forEach(function (h) {
    const set = new RegExp('(?<![\\w$.])(?:(?:window|globalThis|root|self)\\s*\\.\\s*)?' + h.replace(/\$/g, '\\$') + '\\s*\\.\\s*([A-Za-z_$][\\w$]*)\\s*=(?![=>])', 'g');
    let w;
    while ((w = set.exec(bare))) if (planted.indexOf(w[1]) === -1) planted.push(w[1]);
  });
  spiritHolders(bare).forEach(function (h) {
    const re = new RegExp('(?<![\\w$])(?:(?:window|globalThis|root|self)\\s*\\.\\s*)?' + h.replace(/\$/g, '\\$') + '((?:\\s*\\.\\s*[A-Za-z_$][\\w$]*)+)(\\s*\\[)?', 'g');
    let u;
    while ((u = re.exec(bare))) {
      const lead = bare.slice(Math.max(0, u.index - 1), u.index);
      if (lead === '.') continue;
      const segs = u[1].split('.').map(function (s) { return s.trim(); }).filter(Boolean);
      const use = chainUse(run, segs, !!u[2]);
      if (use && !(use.path === CORE && planted.indexOf(use.name) !== -1)) uses.push(use);
    }
  });
  return uses;
}

function namesIn(path, entries) {
  const stem = path === CORE ? 'spirit' : path.replace(/\/script\.js$/, '').split('/').join('.');
  const out = [];
  (entries || []).forEach(function (e) {
    const s = String(e);
    if (s.indexOf(stem + '.') !== 0) return;
    const rest = s.slice(stem.length + 1);
    const first = rest.split('.')[0];
    if (first && out.indexOf(first) === -1) out.push(first);
    if (rest !== first && out.indexOf(rest) === -1) out.push(rest);
  });
  return out;
}

async function judgeFile(rel, text, run, exposedOf) {
  const P = spirit.requireScript('spirit/path/script.js');
  const fs = require('fs');
  const path = require('path');
  const uses = usesOf(text, run).filter(function (u) { return u.path !== rel && u.path !== CORE ? !P.isVendored(u.path) && fs.existsSync(path.join(run, u.path)) : u.path !== rel; });
  const seen = {};
  for (const u of uses) {
    if (!(u.path in seen)) seen[u.path] = await exposedOf(u.path);
    const names = seen[u.path];
    if (!Array.isArray(names) || !names.length) return false;
    if (u.computed) return false;
    if (names.indexOf(u.name) === -1) return false;
  }
  return true;
}

function checks(scriptPath, tools) {
  const test = tools.test;
  const fs = tools.fs || require('fs');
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
        if (/\.js$/.test(d.name) && !P.isVendored(r)) out.push(r);
      });
    }(path.join(tools.run, 'spirit'), 'spirit'));
    return out;
  };
  const files = function () {
    if (!scriptPath) { const all = scripts(); return all.length ? all : null; }
    const rel = String(scriptPath);
    return read(rel) === null ? null : [rel];
  };
  const filed = {};
  const exposedOf = async function (p) {
    if (!(p in filed)) {
      filed[p] = Promise.resolve(spirit.requireScript('spirit/app/testicle/script.js')).then(function (t) {
        if (!t || typeof t['exposed.get'] !== 'function') return null;
        return t['exposed.get']({ script: p }).then(function (r) { return r && !r.stale ? namesIn(p, r.exposed) : null; });
      }).then(null, function () { return null; });
    }
    return filed[p];
  };
  test.over('no script uses a name on a loaded script, the spirit object included, that the script does not expose, as testicle files it', 0.6, files, function (rel) {
    const text = read(rel);
    return text !== null && judgeFile(rel, text, tools.run, exposedOf);
  }, test.limit.slow, { why: 'it reads each script and asks testicle what every script it uses exposes' });
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks, usesOf: usesOf, namesIn: namesIn, judgeFile: judgeFile };
