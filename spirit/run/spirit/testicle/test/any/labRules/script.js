'use strict';
const SPIRIT = require('../../../../script.js');

function appliesTo(scriptPath) {
  return true;
}

function checks(scriptPath, tools) {
const ARGS = scriptPath ? [scriptPath] : [];
const test = tools.test;
const RUN = tools.run;
if (!String(ARGS[0] || '')) {
  const fs = require('fs');
  const path = require('path');
  const top = function () { return require('child_process').execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: RUN, encoding: 'utf8' }).trim(); };
  const trackedAll = function () { return require('child_process').execFileSync('git', ['ls-files'], { cwd: top(), encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter(Boolean); };
  test.run('labMaster lives in repo://lab/, its parts with it, and nothing is left of spirit/test/labMaster/', 0.4, function () {
    const all = trackedAll();
    const want = ['labMaster.js', 'ensureMaster.js', 'labPaths.js', 'labMastPanel.html', 'BONES.md', 'STATE.md'];
    const inLab = all.filter(function (f) { return /^lab\//.test(f); }).map(function (f) { return f.split('/').pop(); });
    const missing = want.filter(function (n) { return inLab.indexOf(n) === -1; });
    const left = all.filter(function (f) { return /^spirit\/test\/labMaster\//.test(f); });
    return (!missing.length && !left.length) || false;
  }, test.limit.quick);
  test.run('the old test folder\'s tools are in repo://lab/, its unused fixture and its visual json are gone', 0.4, function () {
    const all = trackedAll();
    const tools = ['inspect.js', 'runsHome.js', 'wirePaths.js'];
    const inLab = all.filter(function (f) { return /^lab\//.test(f); }).map(function (f) { return f.split('/').pop(); });
    const bad = tools.filter(function (n) { return inLab.indexOf(n) === -1; })
      .concat(all.filter(function (f) { return /^spirit\/test\/(tools|fixtures|visual)\//.test(f); }));
    return !bad.length;
  }, test.limit.quick);
  test.run('.gitignore keeps the lab nodes folder out of git, and git holds nothing under it', 0.4, function () {
    let ignored = false;
    try { require('child_process').execFileSync('git', ['check-ignore', '-q', path.relative(top(), path.join(SPIRIT.requireScript('spirit/testicle/labNodes/script.js').NODES, 'zzProbe', 'x.js')).split(path.sep).join('/')], { cwd: top() }); ignored = true; } catch (e) { ignored = false; }
    const held = trackedAll().filter(function (f) { return /^lab\/node\//.test(f); });
    return (ignored && !held.length) || false;
  }, test.limit.quick);
  test.run('README/HARNESS/HUMAN_TOOLS.md names neither visualScenarios.js nor presenceShow.js', 0.4, function () {
    let t = ''; try { t = fs.readFileSync(path.join(top(), 'README', 'HARNESS', 'HUMAN_TOOLS.md'), 'utf8'); } catch (e) { return false; }
    const named = ['visualScenarios.js', 'presenceShow.js'].filter(function (n) { return t.indexOf(n) !== -1; });
    return !named.length || false;
  }, test.limit.quick);
  const root = top();
  test.over('no test starts spirit/server/script.js itself: every node a test uses comes from scratchNode', 0.4, function () {
    return trackedAll().filter(function (f) { return /^spirit\/run\/.*\/test\/[^/]+\.js$/.test(f) && !/\/test\/headLessChrome\.js$/.test(f) && !/\/test\/test\/headLessChrome\.js$/.test(f); })
      .map(function (f) { return f.slice('spirit/run/'.length); });
  }, function (f) {
    let c = ''; try { c = fs.readFileSync(path.join(root, 'spirit', 'run', f), 'utf8'); } catch (e) { return true; }
    c = c.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1');
    return !(/spawn\s*\([^;]*['"]spirit\/server\/script\.js['"]/.test(c) || /spawn\s*\([^;]*path\.join\([^;]*['"]server\.js['"]/.test(c));
  }, test.limit.slow, { why: 'it reads every tracked test file' });
  const STARTERS = ['scratchNode', 'scratchTree', 'startNodeOn', 'scratchRelay', 'scratchFaceRelay', 'sharedChrome', 'renewChrome', 'chromePage', 'handOut', 'ensure'];
  const SELF = 'spirit/testicle/test/any/labRules/script.js';
  test.over('no general test names a function that starts a lab node, a lab tree or a browser: no file under spirit/testicle/test/ holds scratchNode, scratchTree, startNodeOn, scratchRelay, scratchFaceRelay, sharedChrome, renewChrome, chromePage, handOut or ensure, anywhere in it', 0.8, function () {
    return trackedAll().filter(function (f) { return /^spirit\/run\/spirit\/testicle\/test\/.+\.js$/.test(f) && !/^spirit\/run\/spirit\/testicle\/test\/.+\/test\//.test(f); })
      .map(function (f) { return f.slice('spirit/run/'.length); }).filter(function (f) { return f !== SELF; });
  }, function (f) {
    let c = ''; try { c = fs.readFileSync(path.join(root, 'spirit', 'run', f), 'utf8'); } catch (e) { return false; }
    return !STARTERS.some(function (w) { return new RegExp('\\b' + w + '\\b').test(c); });
  }, test.limit.slow, { why: 'it reads every tracked general test file' });
  const LEFT_OUT = [
    'spirit/contact/faceHome/test/', 'spirit/contact/server/test/', 'spirit/element/search/contact/detail/test/', 'spirit/element/search/contact/row/test/', 'spirit/element/search/icon/list/test/', 'spirit/peer/server/test/', 'spirit/relay/processor/test/', 'spirit/relay/server/test/', 'spirit/relay/test/',
    'spirit/app/testicle/job/publishdata/',
    'spirit/testicle/headLessChrome/test/', 'spirit/app/testicle/job/headlessbrowser/test/', 'spirit/testicle/labNodes/test/', 'spirit/testicle/run/', 'spirit/testicle/scriptClassify/test/',
    'spirit/testicle/test/any/labRules/test/',
  ];
  test.over('no suite names a function that starts a lab node, a lab tree or a browser, but the relay suites, publishdata and the lab tool\'s own suites: no file in a test folder holds one of those words, anywhere in it', 0.8, function () {
    return trackedAll().filter(function (f) { return /^spirit\/run\/spirit\/.*\/test\/[^/]+\.js$/.test(f); })
      .map(function (f) { return f.slice('spirit/run/'.length); })
      .filter(function (f) { return !LEFT_OUT.some(function (o) { return f.indexOf(o) === 0; }); });
  }, function (f) {
    let c = ''; try { c = fs.readFileSync(path.join(root, 'spirit', 'run', f), 'utf8'); } catch (e) { return false; }
    return !STARTERS.some(function (w) { return new RegExp('\\b' + w + '\\b').test(c); });
  }, test.limit.slow, { why: 'it reads every tracked suite' });
}
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
