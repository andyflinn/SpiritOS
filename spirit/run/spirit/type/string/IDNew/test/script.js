'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/string/IDNew/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
let fresh = '';
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };

test.run('spirit/type/string/IDNew/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { require(path.join(RUN, 'spirit', 'script.js')); T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object') || false;
}, test.limit.quick);
test.run('isValid answers true for a well-formed key made just now, which no node has seen', 0.4, function () {
  if (!T) return false;
  try { fresh = spirit.requireScript('spirit/relayAuth/script.js').generateIdentity('zz-idnew').publicKey; } catch (e) { return false; }
  try { return T.isValid(fresh) === true || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('isValid throws an error for an item name, an empty string, a key cut short and a key with a space', 0.4, function () {
  if (!T || !fresh) return false;
  return ['goal/G48', '', fresh.slice(0, 20), fresh.slice(0, 10) + ' ' + fresh.slice(11)].every(throws) || false;
}, test.limit.quick);
