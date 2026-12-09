'use strict';
require('../../../../script.js');


const relayKeys = spirit.requireScript('spirit/peer/relay/key/script.js');
const auth = spirit.requireScript('spirit/relayAuth/script.js');

function createAnswerer(opts) {
  opts = opts || {};
  var rootDir = opts.rootDir;
  var onKeyChanged = typeof opts.onKeyChanged === 'function' ? opts.onKeyChanged : null;

  function askKey(url) {
    return Promise.resolve()
      .then(function () { return opts.askKey(url); })
      .catch(function () { return { ok: false, error: 'unreachable' }; });
  }

  var keyOf = Object.create(null);

  function fetchKey(url) {
    return Promise.resolve()
      .then(function () { return askKey(url); })
      .then(function (answer) {
        var key = answer && answer.relayPublicKey;
        if (typeof key !== 'string' || !key) return null;
        return { key: key };
      });
  }

  function relayKey(url) {
    if (keyOf[url]) return Promise.resolve(keyOf[url]);


    return fetchKey(url)
      .then(function (got) {
        var key = got && got.key;
        if (typeof key !== 'string' || !key) return '';

        var verdict = relayKeys.check(rootDir, url, key);
        if (verdict === 'changed') {
          if (onKeyChanged) {
            try { onKeyChanged(url, relayKeys.pinned(rootDir, url), key); }
            catch (e) {  }
          }
          return '';
        }
        if (verdict === 'new') relayKeys.accept(rootDir, url, key);

        keyOf[url] = key;
        return key;
      })
      .catch(function () { return ''; });
  }

  return { relayKey: relayKey };
}

module.exports = { createAnswerer: createAnswerer };
