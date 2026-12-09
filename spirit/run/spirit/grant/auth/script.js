'use strict';
require('../../script.js');


const fs = require('fs');
const path = require('path');
const nodeStore = spirit.requireScript('spirit/nodeStore/script.js');
const contacts = spirit.requireScript('spirit/contact/engine/script.js');
const limits = spirit.requireScript('spirit/limits/script.js');
const probabilityStringObjectMatch = spirit.requireScript('spirit/search/object/script.js').probabilityStringObjectMatch;
const createProbabilityBucket = spirit.requireScript('spirit/listLimiter/script.js').createProbabilityBucket;
const SEARCH_ROOM = limits.PLAINTEXT_MAX - Buffer.byteLength(JSON.stringify({ items: [], more: false }), 'utf8');

const PATH = /^[A-Za-z][A-Za-z0-9_-]*(\.[A-Za-z0-9_.-]+)?$/;
const refuse = function (code) { return { refusal: code }; };
const text = function (v) { return typeof v === 'string' && v !== ''; };

const TABLE_OPS = ['add', 'delete', 'get', 'search'];

function createApiAuth(opts) {
  const o = opts || {};
  const rootDir = o.rootDir;
  const servedTree = typeof o.tree === 'function' ? o.tree : function () { return Promise.resolve({}); };
  const store = function () { return nodeStore.open(rootDir).auth; };
  function bundles() { return nodeStore.open(rootDir).bundles; }
  function entries() { return nodeStore.open(rootDir).entries; }
  const listeners = [];
  function told(change) { listeners.forEach(function (fn) { try { fn(change); } catch (e) {  } }); }
  function ranked(rows, words, wordsOf, keyOf) {
    const bucket = createProbabilityBucket(Infinity);
    rows.forEach(function (row, i) {
      const score = words ? probabilityStringObjectMatch(words, wordsOf(row)) : 0;
      bucket.seatFor(words ? score * (1 - 1e-9) + 1e-9 / (2 + i) : 1 / (2 + i), { key: keyOf(row), label: JSON.stringify(row) });
    });
    const res = bucket.serialize(null, SEARCH_ROOM);
    return { items: res.items, more: !!res.more };
  }
  function bundleKey(r) { return r.owner + '\n' + r.label; }
  function entryKey(r) { return r.owner + '\n' + r.label + '\n' + r.path; }
  function ownerOf(v) { return typeof v === 'string' && /^[A-Za-z][A-Za-z0-9_-]*(\.[A-Za-z][A-Za-z0-9_-]*)*$/.test(v) ? v : 'node'; }
  function owned(row) { return row ? { owner: ownerOf(row.owner), label: row.label } : row; }

  function branchOf(tree, p) {
    let b = '';
    Object.keys(tree || {}).forEach(function (k) {
      const v = tree[k];
      if (k.length > b.length && (p === k || p.indexOf(k + '.') === 0) && v && typeof v === 'object' && v.ok !== false) b = k;
    });
    return b;
  }
  function pathWhy(tree, p) {
    const b = branchOf(tree, p);
    if (!b) return 'no-such-branch';
    if (p === b || Object.prototype.hasOwnProperty.call(tree[b], p.slice(b.length + 1))) return '';
    return b === 'spirit' ? 'no-such-branch' : 'no-such-verb';
  }
  function served(tree, p) { return pathWhy(tree, p) === ''; }
  function covers(tree, wide, p) { return p === wide || (p.indexOf(wide + '.') === 0 && branchOf(tree, p) === wide); }
  function labelFor(key) {
    let row = null;
    try { row = contacts.byPublicKey(rootDir, key); } catch (e) { row = null; }
    return row && row.myLabel ? String(row.myLabel) : '';
  }


  function dropStaleEntries() {
    return Promise.resolve(servedTree()).then(function (tree) {
      entries().all().forEach(function (e) {
        if (pathWhy(tree, e.path) !== 'no-such-verb') return;
        if (entries().del(e.owner, e.label, e.path)) told({ table: 'entry', row: e, gone: true });
      });
    }).catch(function () {  });
  }
  const OWN_LABEL = 'enableRemote';
  function keepServerBundles() {
    return Promise.resolve(servedTree()).then(function (tree) {
      Object.keys(tree || {}).forEach(function (b) {
        const served_ = tree[b];
        if (!served_ || typeof served_ !== 'object' || served_.ok === false || !Object.prototype.hasOwnProperty.call(served_, 'remote')) return;
        if (ownerOf(b) !== b) return;
        const B = bundles(), E = entries();
        if (!B.get(b, OWN_LABEL)) told({ table: 'bundle', row: B.add(b, OWN_LABEL) });
        E.all().filter(function (e) { return e.owner === b && e.label === OWN_LABEL && e.path !== b; }).forEach(function (e) {
          if (E.del(e.owner, e.label, e.path)) told({ table: 'entry', row: e, gone: true });
        });
        if (!E.get(b, OWN_LABEL, b)) told({ table: 'entry', row: E.add(b, OWN_LABEL, b) });
      });
    }).catch(function () {  });
  }
  function startPass() { return dropStaleEntries().then(keepServerBundles); }
  if (rootDir) {
    startPass();
    const later = setTimeout(startPass, 60000);
    if (later && typeof later.unref === 'function') later.unref();
  }

  return {
    onChange: function (fn) { if (typeof fn === 'function') listeners.push(fn); },

    pathsOf: function (key) { return store().paths(key); },

    labelOf: function (key) { return store().label(key); },

    query: function (a) {
      if (!text(a.key) || !text(a.path)) return refuse('bad-request');
      return { allowed: store().has(a.key, a.path) };
    },

    search: function (a) {
      const words = typeof a.text === 'string' ? a.text.trim() : '';
      const bucket = createProbabilityBucket(Infinity);
      let i = 0;
      for (const r of store().all()) {
        i += 1;
        const served = { name: r.label, key: r.key, path: r.path };
        const score = words ? probabilityStringObjectMatch(words, served) : 0;
        bucket.seatFor(words ? score * (1 - 1e-9) + 1e-9 / (1 + i) : 1 / (1 + i),
          { key: r.key + '\n' + r.path, label: JSON.stringify(served) });
      }
      const res = bucket.serialize(null, SEARCH_ROOM);
      return { ok: true, items: res.items, more: !!res.more };
    },

    grant: function (a) {
      if (!text(a.key) || !text(a.path)) return Promise.resolve(refuse('bad-request'));
      if (!PATH.test(a.path)) return Promise.resolve(refuse('not-a-path'));
      const s = store();
      if (s.has(a.key, a.path)) return Promise.resolve(refuse('already-granted'));
      return Promise.resolve(servedTree()).then(function (tree) {
        if (!served(tree, a.path) && !s.knownPath(a.path)) return refuse('unknown-path');
        const label = s.label(a.key);
        const use = label === null ? labelFor(a.key) : label;
        s.grant(a.key, a.path, use);
        told({ table: 'grant', row: { key: a.key, path: a.path, label: use } });
        return { key: a.key, label: use, path: a.path };
      });
    },

    revoke: function (a) {
      if (!text(a.key) || !text(a.path)) return refuse('bad-request');
      if (!store().revoke(a.key, a.path)) return refuse('not-granted');
      told({ table: 'grant', row: { key: a.key, path: a.path }, gone: true });
      return { revoked: true };
    },

    bundle: function (a) {
      const op = a && a.op;
      if (TABLE_OPS.indexOf(op) === -1) return refuse('bad-request');
      const B = bundles();
      if (op === 'add') {
        if (!text(a.label)) return refuse('bad-request');
        if (ownerOf(a.owner) !== 'node') return refuse('not-node-owned');
        if (B.get('node', a.label)) return refuse('label-taken');
        const made = B.add('node', a.label);
        told({ table: 'bundle', row: made });
        return made;
      }
      if (op === 'search') {
        if (a.text !== undefined && typeof a.text !== 'string') return refuse('bad-request');
        const of = typeof a.owner === 'string' && a.owner ? ownerOf(a.owner) : '';
        const rows = B.all().map(owned).filter(function (row) { return !of || row.owner === of; });
        return ranked(rows, String(a.text || '').trim(), function (row) { return { label: row.label }; }, bundleKey);
      }
      if (!text(a.owner) || !text(a.label)) return refuse('bad-request');
      const was = owned(B.get(a.owner, a.label));
      if (!was) return refuse('no-such-bundle');
      if (op === 'get') return was;
      if (was.owner !== 'node') return refuse('not-node-owned');
      const its = entries().all().filter(function (e) { return e.owner === was.owner && e.label === was.label; });
      B.del(was.owner, was.label);
      its.forEach(function (e) { told({ table: 'entry', row: e, gone: true }); });
      told({ table: 'bundle', row: was, gone: true });
      return was;
    },

    entry: function (a) {
      const op = a && a.op;
      if (TABLE_OPS.indexOf(op) === -1) return Promise.resolve(refuse('bad-request'));
      const E = entries();
      if (op === 'search') {
        if (a.text !== undefined && typeof a.text !== 'string') return Promise.resolve(refuse('bad-request'));
        const rows = E.all().filter(function (e) {
          return (!a.owner || e.owner === ownerOf(a.owner)) && (!a.label || e.label === a.label) && (!a.path || e.path === a.path || e.path.indexOf(a.path + '.') === 0);
        });
        return Promise.resolve(ranked(rows, String(a.text || '').trim(), function (e) { return { label: e.label, path: e.path.split('.').join(' ') }; }, entryKey));
      }
      if (!text(a.owner) || !text(a.label) || !text(a.path)) return Promise.resolve(refuse('bad-request'));
      const holder = owned(bundles().get(a.owner, a.label));
      if (!holder) return Promise.resolve(refuse('no-such-bundle'));
      if (op === 'get' || op === 'delete') {
        const was = E.get(holder.owner, holder.label, a.path);
        if (!was) return Promise.resolve(refuse('not-in-bundle'));
        if (op === 'get') return Promise.resolve(was);
        if (holder.owner !== 'node') return Promise.resolve(refuse('not-node-owned'));
        E.del(was.owner, was.label, was.path);
        told({ table: 'entry', row: was, gone: true });
        return Promise.resolve(was);
      }
      if (holder.owner !== 'node') return Promise.resolve(refuse('not-node-owned'));
      if (!PATH.test(a.path)) return Promise.resolve(refuse('not-a-path'));
      return Promise.resolve(servedTree()).then(function (tree) {
        const why = pathWhy(tree, a.path);
        if (why) return refuse(why);
        const its = E.all().filter(function (e) { return e.owner === holder.owner && e.label === holder.label; });
        if (its.some(function (e) { return covers(tree, e.path, a.path); })) return refuse('already-in-bundle');
        its.filter(function (e) { return covers(tree, a.path, e.path); }).forEach(function (e) {
          if (E.del(e.owner, e.label, e.path)) told({ table: 'entry', row: e, gone: true });
        });
        const made = E.add(holder.owner, holder.label, a.path);
        told({ table: 'entry', row: made });
        return made;
      });
    },
  };
}

module.exports = { createApiAuth: createApiAuth, PATH: PATH };
