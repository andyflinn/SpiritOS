'use strict';
(function () {

const limits = spirit.requireScript('spirit/limits/script.js');

const DEPTH = 64;
const EXTRA = 'noSuchArgumentFromGarbage';
const KINDS = ['string', 'number', 'boolean', 'null', 'object', 'array', 'missing'];
const VALUE = { string: 'garbage', number: 12345, boolean: true, null: null, object: { x: 'garbage' }, array: [1, 2, 3] };
const SIZES = [0, 1, 100, Math.floor(limits.PAYLOAD_MAX * 3 / 4)];
const LONG = 1000;
const BAD = ['nul\u0000nul', 'lone\uD800surrogate', 'ctrl\u0001\u0007\u001B\r\n\t', 'quote"back\\slash', '../../etc/passwd'];

function kindOf(v) { return v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v; }
function deep(n) { let o = 'x'; for (let i = 0; i < n; i++) o = { x: o }; return o; }

function pairs(keys, own) {
  const left = new Set();
  for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) for (const x of KINDS) for (const y of KINDS) {
    if (x === own[i] && y === own[j]) continue;
    left.add(i + ':' + j + ':' + x + ':' + y);
  }
  const rows = [];
  while (left.size) {
    const first = left.values().next().value.split(':');
    const row = new Array(keys.length).fill(null);
    row[Number(first[0])] = first[2];
    row[Number(first[1])] = first[3];
    for (let k = 0; k < keys.length; k++) {
      if (row[k] !== null) continue;
      let best = own[k];
      let bestCount = -1;
      for (const x of KINDS) {
        let count = 0;
        for (let m = 0; m < keys.length; m++) {
          if (row[m] === null || m === k) continue;
          const t = m < k ? m + ':' + k + ':' + row[m] + ':' + x : k + ':' + m + ':' + x + ':' + row[m];
          if (left.has(t)) count++;
        }
        if (count > bestCount) { best = x; bestCount = count; }
      }
      row[k] = best;
    }
    for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) left.delete(i + ':' + j + ':' + row[i] + ':' + row[j]);
    rows.push(row);
  }
  return rows;
}

function garbageFor(request) {
  const keys = request && typeof request === 'object' && !Array.isArray(request) ? Object.keys(request) : [];
  const out = [
    'garbage',
    12345,
    [1, 2, 3],
    { noSuchArgumentFromGarbage: 1 },
  ];
  if (!keys.length) return out;
  const own = keys.map(function (k) { return kindOf(request[k]); });
  const entry = function (row) {
    const a = {};
    keys.forEach(function (k, i) { if (row[i] !== 'missing') a[k] = row[i] === own[i] ? request[k] : VALUE[row[i]]; });
    if (row.every(function (x, i) { return x === own[i] || x === 'missing'; })) a[EXTRA] = 1;
    return a;
  };
  keys.forEach(function (k, i) {
    KINDS.forEach(function (x) { if (x !== own[i]) { const row = own.slice(); row[i] = x; out.push(entry(row)); } });
  });
  pairs(keys, own).forEach(function (row) { out.push(entry(row)); });
  const extra = entry(own); extra[EXTRA] = 1; out.push(extra);
  const nested = {}; keys.forEach(function (k) { nested[k] = deep(DEPTH); }); out.push(nested);
  keys.forEach(function (k, i) {
    if (own[i] !== 'string') return;
    SIZES.map(function (n) { return 'x'.repeat(n); }).concat(BAD).forEach(function (s) {
      if (s === request[k]) return;
      const a = {}; keys.forEach(function (key) { a[key] = request[key]; }); a[k] = s;
      if (s.length <= LONG && BAD.indexOf(s) === -1) a[EXTRA] = 1;
      out.push(a);
    });
  });
  return out;
}

function make(o) {
  if (o.ext !== 'json' || !o.server || typeof o.server.verbs !== 'function') return Promise.resolve(null);
  const named = o.module.slice(o.module.lastIndexOf('/') + 1);
  return Promise.resolve(o.server.verbs()).then(function (tree) {
    const groups = tree && typeof tree === 'object' ? Object.keys(tree) : [];
    const dotted = spirit.dottedPath(String(o.module)).split('.');
    let id = '';
    for (let n = dotted.length; n > 0 && !id; n--) { const d = dotted.slice(0, n).join('.'); if (tree && tree[d]) id = d; }
    const branch = o.server.kind === 'relay' && groups.length === 1 ? groups[0] : (id || named);
    const verbs = tree && tree[branch] && typeof tree[branch] === 'object' ? tree[branch] : null;
    if (!verbs || !Object.keys(verbs).length) return null;
    const list = [];
    Object.keys(verbs).forEach(function (verb) {
      const request = verbs[verb] && verbs[verb].request;
      garbageFor(request).forEach(function (args) {
        if (o.server.kind === 'relay') { const body = {}; body[verb] = args; list.push({ body: body }); }
        else list.push({ call: branch + '.' + verb, args: args });
      });
      if (o.server.kind !== 'relay') list.push({ call: branch + '.' + verb, args: {}, also: branch + '.' + verb });
    });
    return { type: 'application/json; charset=utf-8', body: JSON.stringify(list) };
  });
}

if (typeof module !== 'undefined' && module) module.exports = { make: make };
}());
