'use strict';
const SPIRIT = require('../../../script.js');
const path = require('path');
const { isMainThread, parentPort, workerData } = require('worker_threads');

const RUN = path.resolve(__dirname, '..', '..', '..', '..');

function load(rel, tell) {
  const say = typeof tell === 'function' ? tell : function (o) { try { parentPort.postMessage(o); } catch (e) {  } };
  const before = new Set(Object.keys(require.cache));
  const pulled = function () {
    return Object.keys(require.cache).filter(function (k) { return !before.has(k); }).map(function (k) { return path.relative(RUN, k).split(path.sep).join('/'); })
      .filter(function (r) { return /\.js$/.test(r) && r.indexOf('..') !== 0 && !path.isAbsolute(r) && !SPIRIT.requireScript('spirit/type/string/file/script/testicle/script.js').underTest(r) && r !== rel; });
  };
  let told = null;
  try {
    let served = [];
    try { const A = SPIRIT.requireScript('spirit/server/app/script.js'); if (A && typeof A.serve === 'function') A.serve = function (verbs) { served = Object.keys(verbs && typeof verbs === 'object' ? verbs : {}); }; } catch (e) {  }
    const loaded = SPIRIT.requireScript(rel);
    const names = loaded !== null && (typeof loaded === 'object' || typeof loaded === 'function') ? Object.keys(loaded) : [];
    told = { err: '', requires: pulled(), exposed: names.concat(served.filter(function (v) { return names.indexOf(v) === -1; })) };
  } catch (e) { told = { err: String(e && e.message || e) }; }
  say(told);
  return told;
}

module.exports = { load: load };

if (!isMainThread && require.main === module && workerData && typeof workerData.rel === 'string') {
  process.on('uncaughtException', function (e) { try { parentPort.postMessage({ err: String(e && e.message || e) }); } catch (r) {  } process.exit(0); });
  load(workerData.rel);
}

