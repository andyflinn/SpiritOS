'use strict';
const SPIRIT = spirit;
const { isMainThread, parentPort, workerData } = require('worker_threads');

function ownMembers(o) {
  return Object.keys(o).filter(function (k) {
    let v = null;
    try { v = o[k]; } catch (e) { return true; }
    if (v && typeof v._spiritPath === 'string') return false;
    if (v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).some(function (n) { const w = v[n]; return !!w && (typeof w === 'object' || typeof w === 'function') && typeof w._spiritPath === 'string'; })) return false;
    return true;
  });
}
const CORE = 'spirit/script.js';
function selfAssigned() {
  let src = '';
  try { src = require('fs').readFileSync(require('path').join(SPIRIT.runRoot, CORE), 'utf8'); } catch (e) { return []; }
  const out = [];
  const re = /\bself\.([A-Za-z_$][\w$]*)\s*=(?!=)|defineProperty\(own, '([A-Za-z_$][\w$]*)'/g;
  let m;
  while ((m = re.exec(src))) { const n = m[1] || m[2]; if (out.indexOf(n) === -1) out.push(n); }
  return out;
}
function coreNames(face) {
  const names = [];
  const add = function (n) { if (/^[A-Za-z]/.test(n) && names.indexOf(n) === -1) names.push(n); };
  if (face && typeof face === 'object' && !(face instanceof Error)) Object.getOwnPropertyNames(face).forEach(add);
  ownMembers(SPIRIT).forEach(add);
  selfAssigned().forEach(add);
  return names;
}
function load(rel, tell) {
  const say = typeof tell === 'function' ? tell : function (o) { try { parentPort.postMessage(o); } catch (e) {  } };
  let told = null;
  try {
    let served = [];
    try { const A = SPIRIT.requireScript('spirit/server/app/script.js'); if (A && typeof A.serve === 'function') A.serve = function (verbs) { served = Object.keys(verbs && typeof verbs === 'object' ? verbs : {}); }; } catch (e) {  }
    const loaded = SPIRIT.requireScript(rel);
    if (loaded instanceof Error) throw loaded;
    if (rel === CORE && loaded && typeof loaded.then === 'function') {
      return loaded.then(function (face) { return { err: '', exposed: coreNames(face) }; }, function () { return { err: '', exposed: coreNames(null) }; })
        .then(function (r) { say(r); return r; });
    }
    const names = rel === CORE ? coreNames(loaded) : loaded !== null && (typeof loaded === 'object' || typeof loaded === 'function') ? Object.keys(loaded) : [];
    told = { err: '', exposed: names.concat(served.filter(function (v) { return names.indexOf(v) === -1; })) };
  } catch (e) { told = { err: String(e && e.message || e) }; }
  say(told);
  return told;
}

module.exports = { load: load, ownMembers: ownMembers, selfAssigned: selfAssigned };

if (!isMainThread && spirit.requireScript('spirit/path/script.js').isStarted('spirit/testicle/scriptClassify/nodeLoad/script.js') && workerData && typeof workerData.rel === 'string') {
  process.on('uncaughtException', function (e) { try { parentPort.postMessage({ err: String(e && e.message || e) }); } catch (r) {  } process.exit(0); });
  load(workerData.rel);
}

