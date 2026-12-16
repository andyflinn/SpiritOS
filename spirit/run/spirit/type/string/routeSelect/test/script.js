'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/string/routeSelect/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };

test.run('spirit/type/string/routeSelect/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { require(path.join(RUN, 'spirit', 'script.js')); T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object') || false;
}, test.limit.quick);
test.run('isValid answers true, the boolean, for "", "get", "chat.add", "item.files.add"', 0.4, function () {
  if (!T) return false;
  try { return ["", "get", "chat.add", "item.files.add"].every(function (v) { return T.isValid(v) === true; }) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('isValid throws an error for "two words", "a..b", ".a", 5, null', 0.4, function () {
  if (!T) return false;
  return ["two words", "a..b", ".a", 5, null].every(throws) || false;
}, test.limit.quick);
test.run('defaultValue answers "", which isValid takes', 0.2, function () {
  if (!T) return false;
  try { return T.defaultValue() === '' && T.isValid(T.defaultValue()) === true; } catch (e) { return false; }
}, test.limit.quick);
