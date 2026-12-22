'use strict';
(function () {


function isLoopbackHost(hostname) {
  var h = String(hostname || '').toLowerCase().replace(/^\[(.*)\]$/, '$1');
  return h === 'localhost' || h === '127.0.0.1' || h === '::1';
}

function assertRelayUrl(relayUrl) {
  var target;
  try { target = new URL(relayUrl); }
  catch (e) { throw new Error('bad relay url'); }
  if (target.protocol === 'https:') return target;
  if (target.protocol === 'http:' && isLoopbackHost(target.hostname)) return target;
  throw new Error('relay url must be https (loopback http is allowed for lab relays)');
}

if (typeof module !== 'undefined' && module) module.exports = {
  assertRelayUrl: assertRelayUrl,
  isLoopbackHost: isLoopbackHost,
};
}());
