'use strict';
const SPIRIT = require('../../../../script.js');

function appliesTo(scriptPath) {
  return true;
}

function checks(scriptPath, tools) {
const ARGS = scriptPath ? [scriptPath] : [];
const test = tools.test;
if (!String(ARGS[0] || '')) {
  const SH = { run: tools.run };
  const shFs = require('fs');
  const shPath = require('path');
  const codeText = function (f) {
    let t = '';
    try { t = shFs.readFileSync(shPath.join(SH.run, f), 'utf8'); } catch (e) { return ''; }
    return t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1');
  };
  const inTree = function (rel) { return shFs.existsSync(shPath.join(SH.run, rel)); };
  test.run('spirit/job/engine/script.js is there', 0.2, function () { return inTree('spirit/job/engine/script.js') || false; }, test.limit.quick);
  test.run('spirit/job/joinStepsJob/script.js is there', 0.2, function () { return inTree('spirit/job/joinStepsJob/script.js') || false; }, test.limit.quick);
  test.run('spirit/job/client/script.js is there', 0.2, function () { return inTree('spirit/job/client/script.js') || false; }, test.limit.quick);
  test.run('spirit/job/processJob/script.js is there', 0.2, function () { return inTree('spirit/job/processJob/script.js') || false; }, test.limit.quick);
  test.run('spirit/job/api.js is gone', 0.2, function () { return !inTree('spirit/job/api.js') || false; }, test.limit.quick);
  test.run('spirit/job/data.js is gone', 0.2, function () { return !inTree('spirit/job/data.js') || false; }, test.limit.quick);
  test.run('spirit/joinStepsJob is gone', 0.2, function () { return !inTree('spirit/joinStepsJob') || false; }, test.limit.quick);
  test.run('spirit/app/manager/script.js is there', 0.2, function () { return inTree('spirit/app/manager/script.js') || false; }, test.limit.quick);
  test.run('spirit/app/client/script.js is there', 0.2, function () { return inTree('spirit/app/client/script.js') || false; }, test.limit.quick);
  test.run('spirit/app/api.js is gone', 0.2, function () { return !inTree('spirit/app/api.js') || false; }, test.limit.quick);
  test.run('spirit/app/data.js is gone', 0.2, function () { return !inTree('spirit/app/data.js') || false; }, test.limit.quick);
  test.run('spirit/peer/packet/script.js is there', 0.2, function () { return inTree('spirit/peer/packet/script.js') || false; }, test.limit.quick);
  test.run('spirit/fuckingGarbage/apiTreeIndex/script.js is gone', 0.2, function () { return !inTree('spirit/fuckingGarbage/apiTreeIndex/script.js') || false; }, test.limit.quick);
  test.run('spirit/grant/auth/script.js is there', 0.2, function () { return inTree('spirit/grant/auth/script.js') || false; }, test.limit.quick);
  test.run('spirit/grant/script.js is there', 0.2, function () { return inTree('spirit/grant/script.js') || false; }, test.limit.quick);
  test.run('spirit/grant/client/script.js is there', 0.2, function () { return inTree('spirit/grant/client/script.js') || false; }, test.limit.quick);
  test.run('spirit/bundle/script.js is there', 0.2, function () { return inTree('spirit/bundle/script.js') || false; }, test.limit.quick);
  test.run('spirit/bundle/client/script.js is there', 0.2, function () { return inTree('spirit/bundle/client/script.js') || false; }, test.limit.quick);
  test.run('spirit/branch is gone', 0.2, function () { return !inTree('spirit/branch') || false; }, test.limit.quick);
  test.run('spirit/boxes is gone', 0.2, function () { return !inTree('spirit/boxes') || false; }, test.limit.quick);
  test.run('spirit/apiAuth is gone', 0.2, function () { return !inTree('spirit/apiAuth') || false; }, test.limit.quick);
  test.run('spirit/authTableInterface is gone', 0.2, function () { return !inTree('spirit/authTableInterface') || false; }, test.limit.quick);
  test.run('spirit/grant/tables is gone', 0.2, function () { return !inTree('spirit/grant/tables') || false; }, test.limit.quick);
  test.run('spirit/auth is gone', 0.2, function () { return !inTree('spirit/auth') || false; }, test.limit.quick);
  test.run('spirit/client/packet.js is gone', 0.2, function () { return !inTree('spirit/client/packet.js') || false; }, test.limit.quick);
  test.run('spirit/client/apiTreeIndex.js is gone', 0.2, function () { return !inTree('spirit/client/apiTreeIndex.js') || false; }, test.limit.quick);
  test.run('spirit/client/script.js is there', 0.2, function () { return inTree('spirit/client/script.js') || false; }, test.limit.quick);
  test.run('spirit/peer/relay/key/seal/script.js is there', 0.2, function () { return inTree('spirit/peer/relay/key/seal/script.js') || false; }, test.limit.quick);
  test.run('spirit/peer/door/script.js is there', 0.2, function () { return inTree('spirit/peer/door/script.js') || false; }, test.limit.quick);
  test.run('spirit/peer/relay/key/script.js is there', 0.2, function () { return inTree('spirit/peer/relay/key/script.js') || false; }, test.limit.quick);
  test.run('spirit/app/adapter/script.js is there', 0.2, function () { return inTree('spirit/app/adapter/script.js') || false; }, test.limit.quick);
  test.run('spirit/peer/arrivals/script.js is there', 0.2, function () { return inTree('spirit/peer/arrivals/script.js') || false; }, test.limit.quick);
  test.run('spirit/fs/coreFiles/script.js is there', 0.2, function () { return inTree('spirit/fs/coreFiles/script.js') || false; }, test.limit.quick);
  test.run('spirit/console/loop/script.js is there', 0.2, function () { return inTree('spirit/console/loop/script.js') || false; }, test.limit.quick);
  test.run('spirit/console/command/script.js is there', 0.2, function () { return inTree('spirit/console/command/script.js') || false; }, test.limit.quick);
  test.run('spirit/contact/engine/script.js is there', 0.2, function () { return inTree('spirit/contact/engine/script.js') || false; }, test.limit.quick);
  test.run('spirit/contact/client/script.js is there', 0.2, function () { return inTree('spirit/contact/client/script.js') || false; }, test.limit.quick);
  test.run('spirit/answerRelay is gone', 0.2, function () { return !inTree('spirit/answerRelay') || false; }, test.limit.quick);
  test.run('spirit/apiDoor is gone', 0.2, function () { return !inTree('spirit/apiDoor') || false; }, test.limit.quick);
  test.run('spirit/relayKeys is gone', 0.2, function () { return !inTree('spirit/relayKeys') || false; }, test.limit.quick);
  test.run('spirit/appClient is gone', 0.2, function () { return !inTree('spirit/appClient') || false; }, test.limit.quick);
  test.run('spirit/arrivals is gone', 0.2, function () { return !inTree('spirit/arrivals') || false; }, test.limit.quick);
  test.run('spirit/coreFiles is gone', 0.2, function () { return !inTree('spirit/coreFiles') || false; }, test.limit.quick);
  test.run('spirit/console/loop.js is gone', 0.2, function () { return !inTree('spirit/console/loop.js') || false; }, test.limit.quick);
  test.run('spirit/console/command.js is gone', 0.2, function () { return !inTree('spirit/console/command.js') || false; }, test.limit.quick);
  test.run('spirit/contact/api.js is gone', 0.2, function () { return !inTree('spirit/contact/api.js') || false; }, test.limit.quick);
  test.run('spirit/contact/data.js is gone', 0.2, function () { return !inTree('spirit/contact/data.js') || false; }, test.limit.quick);
  test.run('spirit/contact/script.js is the contact branch\'s interface: the same thirteen verbs as before', 0.2, function () {
    let verbs = null;
    try { verbs = shFs.readdirSync(shPath.join(SH.run, 'spirit', 'contact')).filter(function (n) { if (!/\.json$/.test(n) || n === 'contact.json') return false; try { const j = JSON.parse(shFs.readFileSync(shPath.join(SH.run, 'spirit', 'contact', n), 'utf8')); return !!j && typeof j.description === 'string'; } catch (e) { return false; } }).map(function (n) { return n.slice(0, -5); }).sort(); } catch (e) { verbs = null; }
    const want = ['accept', 'add', 'block', 'claim', 'face', 'faceable', 'forget', 'get', 'join', 'label', 'leave', 'search', 'unblock'];
    return (!!verbs && verbs.join() === want.join()) || false;
  }, test.limit.quick);
  test.run('spirit/app/manager/script.js is the manager: it holds createApp', 0.2, function () {
    return /\bfunction createApp\s*\(/.test(codeText('spirit/app/manager/script.js')) || false;
  }, test.limit.quick);
  test.run('spirit/app/script.js is the interface: it names the verbs search, active, label and icon, and holds no createApp', 0.2, function () {
    const c = codeText('spirit/app/script.js');
    return (['search', 'active', 'label', 'icon'].every(function (v) { return new RegExp('\\b' + v + '\\s*:\\s*\\{|[\'"]' + v + '[\'"]').test(c); }) && !/createApp/.test(c)) || false;
  }, test.limit.quick);
  test.run('spirit/job/engine/script.js is the engine: it holds installJobs', 0.2, function () {
    return /\bfunction installJobs\s*\(/.test(codeText('spirit/job/engine/script.js')) || false;
  }, test.limit.quick);
  test.run('spirit/job/script.js is the interface: it names the verbs search, get, create, cancel and delete, and holds no installJobs', 0.2, function () {
    const c = codeText('spirit/job/script.js');
    return (['search', 'get', 'create', 'cancel', 'delete'].every(function (v) { return new RegExp('\\b' + v + '\\s*:\\s*\\{|[\'"]' + v + '[\'"]').test(c); }) && !/installJobs/.test(c)) || false;
  }, test.limit.quick);
  const requiresProcessJob = function (rel) { return /(?:requireScript|requireOne)\(\s*['"]spirit\/job\/processJob\/script\.js['"]\s*\)/.test(codeText(rel)) || false; };
  test.run('spirit/app/testicle/engine/script.js requires spirit/job/processJob/script.js by its path', 0.2, function () { return requiresProcessJob('spirit/app/testicle/engine/script.js'); }, test.limit.quick);
  test.run('spirit/app/icons/engine/script.js requires spirit/job/processJob/script.js by its path', 0.2, function () { return requiresProcessJob('spirit/app/icons/engine/script.js'); }, test.limit.quick);
  test.run('spirit/app/testicle/job/publishData/cgi/script.js requires spirit/job/processJob/script.js by its path', 0.2, function () { return requiresProcessJob('spirit/app/testicle/job/publishData/cgi/script.js'); }, test.limit.quick);
  test.run('spirit/server/app/script.js requires spirit/job/processJob/script.js by its path', 0.2, function () { return requiresProcessJob('spirit/server/app/script.js'); }, test.limit.quick);
  test.run('spirit/script.js requires spirit/job/processJob/script.js by its path', 0.2, function () { return requiresProcessJob('spirit/script.js'); }, test.limit.quick);
  test.run('spirit/app/testicle/job/publishData/script.js is there', 0.2, function () { return inTree('spirit/app/testicle/job/publishData/script.js') || false; }, test.limit.quick);
  test.run('spirit/app/testicle/job/publishData/manifest.json is there', 0.2, function () { return inTree('spirit/app/testicle/job/publishData/manifest.json') || false; }, test.limit.quick);
  test.run('spirit/app/testicle/job/publishData/cgi/script.js is there', 0.2, function () { return inTree('spirit/app/testicle/job/publishData/cgi/script.js') || false; }, test.limit.quick);
  test.run('spirit/app/testicle/job/publishData/client/script.js is there', 0.2, function () { return inTree('spirit/app/testicle/job/publishData/client/script.js') || false; }, test.limit.quick);
  test.run('spirit/app/publishData is gone', 0.2, function () { return !inTree('spirit/app/publishData') || false; }, test.limit.quick);
  test.run('spirit/app/testicle/cognitive/job/gaps/script.js is there', 0.2, function () { return inTree('spirit/app/testicle/cognitive/job/gaps/script.js') || false; }, test.limit.quick);
  test.run('spirit/app/testicle/cognitive/job/gaps/manifest.json is there', 0.2, function () { return inTree('spirit/app/testicle/cognitive/job/gaps/manifest.json') || false; }, test.limit.quick);
  test.run('spirit/app/testicle/cognitive/job/gaps/cgi/script.js is there', 0.2, function () { return inTree('spirit/app/testicle/cognitive/job/gaps/cgi/script.js') || false; }, test.limit.quick);
  test.run('spirit/app/testicle/cognitive/job/gaps/client/script.js is there', 0.2, function () { return inTree('spirit/app/testicle/cognitive/job/gaps/client/script.js') || false; }, test.limit.quick);
  test.run('spirit/app/testicle/cognitive/job/gaps/element/script.js is there', 0.2, function () { return inTree('spirit/app/testicle/cognitive/job/gaps/element/script.js') || false; }, test.limit.quick);
  test.run('spirit/app/cognitive is gone', 0.2, function () { return !inTree('spirit/app/cognitive') || false; }, test.limit.quick);
}
}

const FORBIDS_NAMES = ['spirit/client/packet.js'];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
