'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const S = require(path.join(RUN, 'spirit', 'script.js'));
const test = S.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = require('../../../../tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/test/relayKeys/' + name + tempAsked); }
test.after(function () { try { if (W.home) nodeStore.open(W.home).close(); } catch (e) {  } try { fs.rmSync(tempFolder.path('spirit/test/relayKeys'), { recursive: true, force: true }); } catch (e) {  } });
const relayKeys = S.requireScript('spirit/peer/relay/key/script.js');
const nodeStore = S.requireScript('spirit/nodeStore/script.js');

const URL_A = 'https://says-i-own-it.example';
const KEY_A = 'MCowBQYDK2VwAyEAKEYAKEYAKEYAKEYAKEYAKEYAKEYAKEYAKEYAKEYAKEYAKEY=';
const URL_B = 'https://starred.example';
const KEY_B = 'MCowBQYDK2VwAyEAKEYBKEYBKEYBKEYBKEYBKEYBKEYBKEYBKEYBKEYBKEYBKEY=';
const W = { home: null, a: null, b: null };

test.run('a relay row is there to report on', 0.2, function () {
  W.home = ownTemp('spirit-relaykeys-');
  return relayKeys.accept(W.home, URL_A, KEY_A) === true || false;
}, test.limit.quick);
test.run('it notes the seat the relay says this node holds', 0.2, function () {
  if (!W.home) return false;
  relayKeys.ownerSeat(W.home, URL_A, 'andy');
  W.a = nodeStore.open(W.home).contact.get(KEY_A) || {};
  return !!W.a.seated || false;
}, test.limit.quick);
test.run('the report sets no star, because a report is the relay\'s own word and any relay can say it', 0.8, function () {
  if (!W.a) return false;
  return !W.a.mine || false;
}, test.limit.quick);

test.run('a report takes no star away either', 0.2, function () {
  if (!W.home) return false;
  relayKeys.accept(W.home, URL_B, KEY_B);
  nodeStore.open(W.home).contact.set(KEY_B, { mine: true });
  relayKeys.ownerSeat(W.home, URL_B, 'andy');
  W.b = nodeStore.open(W.home).contact.get(KEY_B) || {};
  return !!W.b.mine || false;
}, test.limit.quick);
test.run('a report on a starred row still notes the seat', 0.2, function () {
  if (!W.b) return false;
  return !!W.b.seated || false;
}, test.limit.quick);

test.after(function () {
  if (W.home) { try { fs.rmSync(W.home, { recursive: true, force: true }); } catch (e) {  } }
});
