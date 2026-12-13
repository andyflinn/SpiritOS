'use strict';
const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = LOADER.requireScript('spirit/tempFolder/script.js').tempFolder;
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const SUBJECT = 'spirit/app/testicle/preferences/script.js';
const ROUTE = 'spirit/app/testicle/preferences/test/script';
const ROOT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });

let E = null;
let n = 0;
const fileOf = function (text) {
  const f = path.join(ROOT, 'p' + (n++) + '.json');
  if (text !== undefined) fs.writeFileSync(f, text);
  return f;
};
const open = function (text) { const f = fileOf(text); return { f: f, p: E.open(f) }; };
const json = function (v) { return JSON.stringify(v); };
const DEFAULTS = { interactive: true, scriptJson: false, labsHeld: false };
const code = function (fn) { try { fn(); return ''; } catch (e) { return String((e && e.refusal) || ''); } };

test.run('spirit/app/testicle/preferences/script.js exists and loads, handing out open', 0.2, function () {
  try { E = LOADER.requireScript(SUBJECT); } catch (e) { E = null; }
  return (!!E && typeof E.open === 'function') || false;
}, test.limit.quick);
test.run('open of a file that is not there answers get with the defaults: interactive true, scriptJson false, labsHeld false; the answer is a copy, changing it changes nothing', 0.4, function () {
  if (!E) return false;
  const o = open();
  const g = o.p.get();
  g.interactive = false;
  return (typeof o.p.get === 'function' && typeof o.p.set === 'function' && json(o.p.get()) === json(DEFAULTS) && !fs.existsSync(o.f)) || false;
}, test.limit.quick);
test.run('open reads interactive and scriptJson of the file, and labsHeld is false whatever the file says: it is false at every start', 0.4, function () {
  if (!E) return false;
  const o = open(JSON.stringify({ interactive: false, scriptJson: true, labsHeld: true }));
  return json(o.p.get()) === json({ interactive: false, scriptJson: true, labsHeld: false });
}, test.limit.quick);
test.run('open takes each preference of the file that is a boolean, and the default for one that is not; a file that is not JSON gives every default', 0.4, function () {
  if (!E) return false;
  const a = open(JSON.stringify({ interactive: 'no', scriptJson: true }));
  const b = open('not json at all');
  const c = open('null');
  return (json(a.p.get()) === json({ interactive: true, scriptJson: true, labsHeld: false }) && json(b.p.get()) === json(DEFAULTS) && json(c.p.get()) === json(DEFAULTS)) || false;
}, test.limit.quick);
test.run('set of a changed preference answers {preferences, was, changed: true}, get answers the new ones, and the file holds interactive and scriptJson only, two-space indented with a newline at the end', 0.6, function () {
  if (!E) return false;
  const o = open();
  const r = o.p.set({ scriptJson: true });
  const text = fs.existsSync(o.f) ? fs.readFileSync(o.f, 'utf8') : '';
  return (json(r.preferences) === json({ interactive: true, scriptJson: true, labsHeld: false }) && json(r.was) === json(DEFAULTS) && r.changed === true && json(o.p.get()) === json(r.preferences) &&
    text === JSON.stringify({ interactive: true, scriptJson: true }, null, 2) + '\n') || false;
}, test.limit.quick);
test.run('what set wrote is read by the next open: the preferences survive a restart', 0.4, function () {
  if (!E) return false;
  const o = open();
  o.p.set({ interactive: false, scriptJson: true });
  return json(E.open(o.f).get()) === json({ interactive: false, scriptJson: true, labsHeld: false });
}, test.limit.quick);
test.run('set of what is already so answers changed false and writes no file; set of nothing, {} or undefined, does the same', 0.4, function () {
  if (!E) return false;
  const o = open();
  const a = o.p.set({ interactive: true, scriptJson: false });
  const b = o.p.set({});
  const c = o.p.set(undefined);
  return (a.changed === false && b.changed === false && c.changed === false && json(c.preferences) === json(DEFAULTS) && json(c.was) === json(DEFAULTS) && !fs.existsSync(o.f)) || false;
}, test.limit.quick);
test.run('set of labsHeld is a change in memory only: get answers it, the file never holds labsHeld, and the next open has it false', 0.6, function () {
  if (!E) return false;
  const o = open();
  const r = o.p.set({ labsHeld: true });
  const text = fs.existsSync(o.f) ? fs.readFileSync(o.f, 'utf8') : '';
  const kept = o.p.get().labsHeld === true && r.changed === true;
  o.p.set({ scriptJson: true });
  const after = fs.readFileSync(o.f, 'utf8');
  return (kept && text.indexOf('labsHeld') === -1 && after.indexOf('labsHeld') === -1 && E.open(o.f).get().labsHeld === false) || false;
}, test.limit.quick);
test.run('set refuses with no-such-argument a name the preferences do not hold, a value that is not a boolean, and a preferences that is not an object, and changes nothing: not one of the names it was given, nor the file', 0.8, function () {
  if (!E) return false;
  const o = open();
  const codes = [{ nope: true }, { interactive: 'false' }, { interactive: 1 }, { scriptJson: null }, { interactive: false, nope: true }, 'text', 7, null, [true]].map(function (g) { return code(function () { o.p.set(g); }); });
  return (codes.every(function (c) { return c === 'no-such-argument'; }) && json(o.p.get()) === json(DEFAULTS) && !fs.existsSync(o.f)) || false;
}, test.limit.quick);
test.run('a file that holds debug true keeps it when set writes the file; a file without it never gains it', 0.6, function () {
  if (!E) return false;
  const a = open(JSON.stringify({ debug: true, interactive: true, scriptJson: false }));
  a.p.set({ scriptJson: true });
  const b = open(JSON.stringify({ interactive: true, scriptJson: false }));
  b.p.set({ scriptJson: true });
  const ta = JSON.parse(fs.readFileSync(a.f, 'utf8'));
  const tb = JSON.parse(fs.readFileSync(b.f, 'utf8'));
  return (ta.debug === true && ta.scriptJson === true && !('debug' in tb) && tb.scriptJson === true) || false;
}, test.limit.quick);
test.run('the module knows nothing of the engine: its script requires no app server, no database and no engine', 0.4, function () {
  let c = ''; try { c = fs.readFileSync(path.join(RUN, SUBJECT), 'utf8'); } catch (e) { return false; }
  return (c.length > 0 && !/appServer|node:sqlite|testicle\/engine/.test(c)) || false;
}, test.limit.quick);
test.run('debug is true when the file holds debug true, and false for a file without it, a file where it is not true, and a file that is not there', 0.4, function () {
  if (!E) return false;
  const yes = open(JSON.stringify({ debug: true }));
  const no = [open(JSON.stringify({ interactive: true })), open(JSON.stringify({ debug: 'true' })), open(JSON.stringify({ debug: 1 })), open()];
  return (yes.p.debug === true && no.every(function (o) { return o.p.debug === false; })) || false;
}, test.limit.quick);
