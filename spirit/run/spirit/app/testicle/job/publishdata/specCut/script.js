'use strict';
require('../../../../../script.js');
const fs = require('fs');
const path = require('path');

const LABEL_MAX = 64;
const NOTHING = 'nothing written yet';

function letters(text) { return String(text).toLowerCase().replace(/[^a-z]/g, ''); }
function firstWords(text) {
  return String(text).toLowerCase().replace(/\([^)]*\)/g, ' ').split(/[^a-z]+/).filter(Boolean).slice(0, 3).join('');
}
function label(text) {
  let t = String(text).replace(/`/g, '').replace(/\s+/g, ' ').trim();
  while (Buffer.byteLength(t) > LABEL_MAX) t = t.slice(0, -1);
  return t.trim();
}
function headingsOf(md) {
  const found = [];
  let fenced = false;
  String(md).replace(/\r\n/g, '\n').split('\n').forEach(function (line) {
    if (/^```/.test(line)) { fenced = !fenced; return; }
    if (fenced) return;
    const m = /^(#{1,6})\s+(.*)$/.exec(line);
    if (m) found.push({ level: m[1].length, text: m[2] });
  });
  return found;
}

function cut(md, rootSegment) {
  const heads = headingsOf(md);
  if (!heads.length) return null;
  const root = { segment: letters(rootSegment).slice(0, 32) || 'doc', title: label(heads[0].text) || 'untitled', paragraph: NOTHING };
  const stack = [{ level: heads[0].level, node: root }];
  heads.slice(1).forEach(function (h) {
    while (stack.length > 1 && stack[stack.length - 1].level >= h.level) stack.pop();
    const parent = stack[stack.length - 1].node;
    const siblings = parent.detail = parent.detail || [];
    const base = firstWords(h.text).slice(0, 30) || 'part';
    let segment = base;
    let n = 0;
    while (siblings.some(function (s) { return s.segment === segment; })) { n += 1; segment = base + String.fromCharCode(96 + n); }
    const node = { segment: segment, title: label(h.text) || 'part', paragraph: NOTHING };
    siblings.push(node);
    stack.push({ level: h.level, node: node });
  });
  return root;
}

function mdOf(script) {
  return path.posix.join(path.posix.dirname(script), 'test', path.posix.basename(script, '.js') + '.md');
}

function specFor(run, script) {
  let md = '';
  try { md = fs.readFileSync(path.join(run, mdOf(script)), 'utf8'); } catch (e) { return null; }
  const folder = path.posix.basename(path.posix.dirname(script));
  const doc = cut(md, folder);
  if (!doc) return null;
  try { spirit.requireScript('spirit/type/object/doc/script.js').isValid(doc); } catch (e) { return null; }
  return doc;
}

module.exports = { cut: cut, specFor: specFor, mdOf: mdOf };
