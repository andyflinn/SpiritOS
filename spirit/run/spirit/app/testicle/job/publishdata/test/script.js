'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const VR = SPIRIT.requireScript('spirit/testicle/verbRequest/script.js');
const DIR = 'spirit/app/testicle/job/publishdata';
const FILE = path.join(RUN, DIR, 'script.js');
const has = function (rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } };
const read = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return null; } };
const own = function () { return (read(DIR + '/script.js') || '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1'); };
const W = {};

test.run('its script.js loads in node and declares its verbs', 0.2, function () {
  try { W.m = require(FILE); } catch (e) { W.m = null; }
  return (!!W.m && !!W.m.verbs && typeof W.m.verbs === 'object') || false;
}, test.limit.quick);
test.run('its one verb is run, and run takes nothing', 0.4, async function () {
  if (!W.m) return false;
  const listed = JSON.stringify(W.m.verbs);
  let b = null; try { b = await SPIRIT.requireScript(DIR + '/script.js'); } catch (e) { b = null; }
  return (listed === '["run"]' && !!b && JSON.stringify(Object.keys(b.verbs || {})) === '["run"]' && JSON.stringify(VR.shapeOf(RUN, b.verbs.run)) === '{}') || false;
}, test.limit.quick);
test.run('its run.json describes run and takes nothing, as script.js declares it', 0.4, function () {
  let j = null; try { j = JSON.parse(read(DIR + '/run.json')); } catch (e) { j = null; }
  return (!!j && typeof j.description === 'string' && !!j.description.trim() && JSON.stringify(VR.shapeOf(RUN, j.request || {})) === '{}') || false;
}, test.limit.quick);
test.run('it requires its own client, spirit/app/testicle/job/publishdata/client/script.js, the five verbs\' description, and no other script', 0.4, function () {
  const named = own().match(/requireScript\(\s*'([^']+)'\s*\)/g) || [];
  const paths = named.map(function (r) { return /'([^']+)'/.exec(r)[1]; }).filter(function (p, i, a) { return a.indexOf(p) === i; });
  return (JSON.stringify(paths.sort()) === JSON.stringify(['spirit/app/testicle/job/publishdata/client/script.js', 'spirit/server/app/verbs/script.js'])) || false;
}, test.limit.quick);
test.run('in node, requiring it brings its client, at spirit.app.testicle.job.publishdata.client', 0.2, async function () {
  const s = globalThis.spirit;
  try { await Promise.resolve(s.requireScript(DIR + '/script.js')); } catch (e) { return false; }
  const c = s.app && s.app.testicle && s.app.testicle.job && s.app.testicle.job.publishdata && s.app.testicle.job.publishdata.client;
  return (!!c && typeof c === 'object') || false;
}, test.limit.quick);
test.run('its folder is a cgi app and a branch: cgi/script.js beside it and its client, no server and no face', 0.4, function () {
  const p = SPIRIT.appParts(DIR);
  return (has(p.cgi) && has(p.script) && has(p.client) && has(p.manifest) && !has(p.server) && !has(p.face) &&
    SPIRIT.isAppPath(DIR, has, read) === true && SPIRIT.isBranchPath(DIR, has) === true) || false;
}, test.limit.quick);
