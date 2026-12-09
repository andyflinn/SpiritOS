'use strict';


const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..');
const S = require(path.join(RUN, 'spirit', 'script.js'));
const test = S.requireScript('spirit/testicle/testReport/script.js');
const U = S.requireScript('spirit/relayUrl/script.js');

function asked(url) { try { return U.assertRelayUrl(url).href; } catch (e) { return 'throws: ' + e.message; } }

test.run('isLoopbackHost takes localhost, 127.0.0.1 and ::1, in any case, as loopback', 0.2, function () {
  const got = ['localhost', 'LOCALHOST', '127.0.0.1', '::1'].map(U.isLoopbackHost);
  return got.every(function (x) { return x === true; }) || false;
}, test.limit.quick);
test.run('isLoopbackHost takes any other host, an empty one and none as not loopback', 0.2, function () {
  const got = ['spirit.andyflinn.com', '127.0.0.2', '10.0.0.1', 'localhost.example', '', null, undefined].map(U.isLoopbackHost);
  return got.every(function (x) { return x === false; }) || false;
}, test.limit.quick);
test.run('an https relay url is taken, answered as a URL', 0.2, function () {
  const u = (function () { try { return U.assertRelayUrl('https://noderoutes.net/'); } catch (e) { return e; } })();
  return (u instanceof URL && u.hostname === 'noderoutes.net') || false;
}, test.limit.quick);
test.run('http to loopback is taken, for lab relays', 0.2, function () {
  const got = ['http://localhost:45420/', 'http://127.0.0.1:45420/', 'http://[::1]:45420/'].map(asked);
  return got.every(function (x) { return x.indexOf('throws') !== 0; }) || false;
}, test.limit.quick);
test.run('http to any other host is refused, since a public relay must be https', 0.2, function () {
  const got = ['http://noderoutes.net/', 'http://10.0.0.1:45420/', 'http://localhost.example/'].map(asked);
  return got.every(function (x) { return /^throws: relay url must be https/.test(x); }) || false;
}, test.limit.quick);
test.run('another protocol is refused, even to loopback', 0.2, function () {
  const got = ['ws://localhost:45420/', 'ftp://noderoutes.net/', 'file:///etc/passwd'].map(asked);
  return got.every(function (x) { return /^throws: relay url must be https/.test(x); }) || false;
}, test.limit.quick);
test.run('what is no url at all is refused as a bad relay url', 0.2, function () {
  const got = ['noderoutes.net', '', null, undefined, 'https//x'].map(asked);
  return got.every(function (x) { return x === 'throws: bad relay url'; }) || false;
}, test.limit.quick);
