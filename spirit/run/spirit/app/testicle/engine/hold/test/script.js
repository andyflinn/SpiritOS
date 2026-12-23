'use strict';
const LOADER = spirit;
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/app/testicle/engine/hold/script.js';

let H = null;
const NOW = 1000000000;
const ask = function (o) { return H.decide(Object.assign({ by: '', since: 0, red: true, asker: 'me', now: NOW }, o)); };

test.run('spirit/app/testicle/engine/hold/script.js loads, handing out decide and HOLD_MS, an hour', 0.4, function () {
  try { H = LOADER.requireScript(SUBJECT); } catch (e) { H = null; }
  return (!!H && typeof H.decide === 'function' && H.HOLD_MS === 3600000) || false;
}, test.limit.quick);
test.run('a hold of a script with no red is refused no-current-red', 0.8, function () {
  return (!!H && ask({ red: false, holder: 'me' }).refused === 'no-current-red') || false;
}, test.limit.quick);
test.run('a red script nobody holds, asked without holder, answers ""; a holder not the asker is refused', 0.8, function () {
  if (!H) return false;
  return (ask({}).holder === '' && !ask({}).refused && ask({ holder: 'you' }).refused === 'not-the-asker') || false;
}, test.limit.quick);
test.run('the asker takes a free red script; asked again by another, it answers its holder, and another taking it is refused held', 0.9, function () {
  if (!H) return false;
  const took = ask({ holder: 'me' });
  const seen = ask({ by: 'me', since: NOW - 10, asker: 'you' });
  const tried = ask({ by: 'me', since: NOW - 10, asker: 'you', holder: 'you' });
  return (took.take === true && took.holder === 'me' && seen.holder === 'me' && tried.refused === 'held' && tried.heldBy === 'me' && tried.heldSince === NOW - 10) || false;
}, test.limit.quick);
test.run('the holder asking without holder clears its own hold and is answered ""', 0.8, function () {
  if (!H) return false;
  const d = ask({ by: 'me', since: NOW - 10 });
  return (d.clear === true && d.holder === '') || false;
}, test.limit.quick);
test.run('a hold older than an hour has expired: it is cleared, and holding the script again succeeds', 0.8, function () {
  if (!H) return false;
  const d = ask({ by: 'you', since: NOW - H.HOLD_MS - 1, holder: 'me' });
  return (d.clear === true && d.take === true && d.holder === 'me') || false;
}, test.limit.quick);
test.run('a hold ends when the script has no red left: it is cleared, and asking is refused', 0.8, function () {
  if (!H) return false;
  const d = ask({ by: 'me', since: NOW - 10, red: false });
  return (d.clear === true && d.refused === 'no-current-red') || false;
}, test.limit.quick);
