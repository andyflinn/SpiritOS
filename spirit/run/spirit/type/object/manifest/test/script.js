'use strict';

// spirit/run/spirit/type/object/manifest/test/script.js
// The tests of spirit/type/object/manifest/script.js, and of no other module (goal/G49.29, box v15: "the manifest file stands at
// <appFolder>/manifest.json", "it is defined in spirit.type.object.manifest", "the manifest will be small and flat, without
// sub-objects"; "three mandatory trunk level fields": icon spirit.type.string.glyph, label spirit.type.string.label, intrinsic
// spirit.type.boolean; "remote:spirit.type.boolean", optional; "spirit.type.object.manifest no longer has a shell member", "no more
// node section"). A type script.js is an object of static functions (goal/G48.4): defaultValue() passes its own check,
// isValid(v) answers true or throws. Each field's good and bad values are its own type's, read from that type.

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/manifest/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
const valid = function (v) { try { return T.isValid(v) === true; } catch (e) { return false; } };

test.run('spirit/type/object/manifest/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object' && typeof T.isValid === 'function' && typeof T.defaultValue === 'function') || false;
}, test.limit.quick);
// The fields' own types, a value each takes (its default) and one each refuses (a number).
const GLYPH = LOADER.requireScript('spirit/type/string/glyph/script.js');
const LABEL = LOADER.requireScript('spirit/type/string/label/script.js');
const BOOL = LOADER.requireScript('spirit/type/boolean/script.js');
const ok = function () { return { icon: GLYPH.defaultValue(), label: LABEL.defaultValue(), intrinsic: BOOL.defaultValue() }; };
const without = function (k) { const m = ok(); delete m[k]; return m; };
const with_ = function (k, v) { const m = ok(); m[k] = v; return m; };

test.run('its defaultValue passes its own isValid', 0.2, function () {
  if (!T) return false;
  return valid(T.defaultValue()) || false;
}, test.limit.quick);
test.run('its defaultValue holds icon, label and intrinsic, each its type\'s', 0.2, function () {
  if (!T) return false;
  const d = T.defaultValue();
  const each = function (t, v) { try { return t.isValid(v) === true; } catch (e) { return false; } };
  return (!!d && each(GLYPH, d.icon) && each(LABEL, d.label) && each(BOOL, d.intrinsic)) || false;
}, test.limit.quick);
test.run('a manifest of icon, label and intrinsic, each its type\'s, is valid', 0.2, function () {
  return (!!T && valid(ok())) || false;
}, test.limit.quick);
test.run('a manifest with remote true, or remote false, beside them is valid', 0.2, function () {
  return (!!T && valid(with_('remote', true)) && valid(with_('remote', false))) || false;
}, test.limit.quick);
test.run('a manifest without icon is refused', 0.4, function () { return (!!T && valid(ok()) && throws(without('icon'))) || false; }, test.limit.quick);
test.run('a manifest without label is refused', 0.4, function () { return (!!T && valid(ok()) && throws(without('label'))) || false; }, test.limit.quick);
test.run('a manifest without intrinsic is refused', 0.4, function () { return (!!T && valid(ok()) && throws(without('intrinsic'))) || false; }, test.limit.quick);
test.run('an icon that is no glyph is refused', 0.4, function () { return (!!T && valid(ok()) && throws(with_('icon', 5))) || false; }, test.limit.quick);
test.run('a label that is no label is refused', 0.4, function () { return (!!T && valid(ok()) && throws(with_('label', 5))) || false; }, test.limit.quick);
test.run('an intrinsic that is no boolean is refused', 0.4, function () { return (!!T && valid(ok()) && throws(with_('intrinsic', 'yes'))) || false; }, test.limit.quick);
test.run('a manifest with runArguments true, or runArguments false, beside them is valid', 0.2, function () {
  return (!!T && valid(with_('runArguments', true)) && valid(with_('runArguments', false))) || false;
}, test.limit.quick);
test.run('a runArguments that is no boolean is refused', 0.4, function () { return (!!T && valid(ok()) && throws(with_('runArguments', 'yes')) && throws(with_('runArguments', 1))) || false; }, test.limit.quick);
test.run('a remote that is no boolean is refused', 0.4, function () { return (!!T && valid(ok()) && throws(with_('remote', 'no'))) || false; }, test.limit.quick);
test.run('a manifest with a shell member is refused', 0.4, function () { return (!!T && valid(ok()) && throws(with_('shell', { mount: true }))) || false; }, test.limit.quick);
test.run('a manifest with a node member is refused', 0.4, function () { return (!!T && valid(ok()) && throws(with_('node', { mount: true }))) || false; }, test.limit.quick);
test.run('a manifest with any sub-object is refused: it is flat', 0.4, function () {
  return (!!T && valid(ok()) && throws(with_('zz', { a: 1 })) && throws(with_('zz', [1]))) || false;
}, test.limit.quick);
test.run('what is no object is refused: null, a list, a string, a number', 0.4, function () {
  if (!T) return false;
  return [null, [], 'manifest', 5].every(throws) || false;
}, test.limit.quick);

// ── ITS MEMBERS (goal/G49.52, box v17, decided 1) ── The shape it hands the argument check is its members, under that one name.
test.run('it holds its members under the one name members: icon, label, intrinsic and the optional remote and runArguments (goal/G49.58, Andy: runArguments:spirit.type.boolean)', 0.2, function () {
  if (!T) return false;
  const m = T.members;
  return (!!m && m.icon === 'spirit/type/string/glyph/script.js' && m.label === 'spirit/type/string/label/script.js' && m.intrinsic === 'spirit/type/boolean/script.js' && m.remote === 'spirit/type/boolean/script.js?' && m.runArguments === 'spirit/type/boolean/script.js?' && Object.keys(m).length === 5) || false;
}, test.limit.quick);
test.run('it holds no FIELDS, the shape being its members', 0.2, function () { return (!!T && !('FIELDS' in T)) || false; }, test.limit.quick);
