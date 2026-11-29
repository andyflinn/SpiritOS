'use strict';

// spirit/run/spirit/app/agent/type/string/secret/test/script.js
// The tests of spirit/app/agent/type/string/secret/script.js, and of no other module (spec: ./script.md). goal/G48.4, the box: "a type script.js
// is an object containing static functions ... defaultValue() returns a default value that passes validation, and
// isValid(something) return boolean true if something is valid and throws and error if something is NOT valid."
// spirit.type.string.secret: a secret, a line of up to 1024 bytes with no spaces (Q4, Andy: "spirit/app/agent/type/string/secret/script.js").

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
// What it judges, by its run-root path, the one place it is named (goal/G49.6).
const SUBJECT = 'spirit/app/agent/type/string/secret/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };

test.run('spirit/app/agent/type/string/secret/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { require(path.join(RUN, 'spirit', 'script.js')); T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object') || false;
}, test.limit.quick);
test.run('isValid answers true, the boolean, for "sk-abc123", "a".repeat(1024)', 0.4, function () {
  if (!T) return false;
  try { return ['sk-abc123', 'a'.repeat(1024)].every(function (v) { return T.isValid(v) === true; }) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('isValid throws an error for "has a space", "a".repeat(1025), 5, {}', 0.4, function () {
  if (!T) return false;
  return ['has a space', 'a'.repeat(1025), 5, {}].every(throws) || false;
}, test.limit.quick);
