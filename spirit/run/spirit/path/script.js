'use strict';
(function () {
  var VENDORED_FOLDERS = ['spirit/fs/chokidar', 'spirit/fs/readdirp', 'spirit/element/codeMirror', 'spirit/element/markdownIt'];
  var STATE_FOLDERS = ['state', 'app-state', '.git'];
  var TOOLS = ['spirit/testicle/testReport/script.js', 'spirit/testicle/testModule/script.js', 'spirit/testicle/headLessChrome/script.js'];
  var SPECIAL = ['spirit/testicle/scriptClassify/script.js'];
  var STARTERS = ['spirit/server/script.js', 'spirit/console/script.js'];
  var STAND_IN = 'spirit/app/testicle/temp';
  var RUNNER = /^(?:spirit\/app\/testicle\/temp\/)?spirit\/testicle\/run\/([^/]+)\/script\.js$/;
  var UNDER_TEST = /(^|\/)test\//;
  var TEST_STATE = /(^|\/)test\/[^/]+\.json$/;
  var COGNITIVE_JOB = /(^|\/)cognitive\/job\/[^/]+\.json$/;

  function slashed(p) { return String(p === null || p === undefined ? '' : p).replace(/\\/g, '/'); }
  function segments(p) { return slashed(p).split('/'); }

  function isVendored(p) {
    var s = '/' + slashed(p) + '/';
    return VENDORED_FOLDERS.some(function (v) { return s.indexOf('/' + v + '/') !== -1; });
  }
  function isStateFolder(name) { return STATE_FOLDERS.indexOf(String(name)) !== -1; }
  function inStateFolder(p) { return segments(p).slice(0, -1).some(isStateFolder); }
  function isUnderTest(p) { return UNDER_TEST.test(slashed(p)); }
  function isSuite(p) { var s = segments(p); return s.length > 1 && s[s.length - 2] === 'test'; }
  function isTestState(p) { return TEST_STATE.test(slashed(p)); }
  function ownTestOf(p) {
    var s = segments(p);
    return s.slice(0, -1).concat(['test', s[s.length - 1]]).join('/');
  }
  function fileOfOwnTest(p) {
    var s = segments(p);
    return s.slice(0, -2).concat([s[s.length - 1]]).join('/');
  }
  function ownDocOf(p) {
    var s = segments(p);
    return s.slice(0, -1).concat(['test', s[s.length - 1].replace(/\.js$/, '') + '.md']).join('/');
  }
  function ownRecordOf(p) {
    var s = segments(p);
    return s.slice(0, -1).concat(['test', s[s.length - 1].replace(/\.js$/, '') + '.json']).join('/');
  }
  function fileOfOwnRecord(p) {
    var s = segments(p);
    return s.slice(0, -2).concat([s[s.length - 1].replace(/\.json$/, '') + '.js']).join('/');
  }
  function runnerKind(p) { var m = RUNNER.exec(slashed(p)); return m ? m[1] : ''; }
  function isRunner(p) { return runnerKind(p) !== ''; }
  function isTool(p) { return TOOLS.indexOf(slashed(p)) !== -1; }
  function isSpecial(p) { return SPECIAL.indexOf(slashed(p)) !== -1; }
  function isStarter(p) { return STARTERS.indexOf(slashed(p)) !== -1; }
  function startArgs(script, args) { return [STARTERS[0], '--run', slashed(script)].concat((args || []).map(String)); }
  function startsNode(commandLine) {
    var c = ' ' + slashed(commandLine) + ' ';
    var at = c.indexOf(STARTERS[0] + ' ');
    return at !== -1 && !/\s(-e|--eval|-p|--print)\s/.test(c.slice(0, at)) && !/^\s*--(app|run)\s/.test(c.slice(at + STARTERS[0].length));
  }
  function isStarted(p) {
    if (typeof process !== 'object' || !process || !Array.isArray(process.argv) || !p) return false;
    var started = slashed(process.argv[1]);
    if (started.indexOf(STAND_IN + '/') === 0) started = started.slice(STAND_IN.length + 1);
    return started === slashed(p);
  }
  function inRun(p) {
    var s = slashed(p);
    if (!s || s.charAt(0) === '/' || /^[A-Za-z]:/.test(s)) return false;
    return segments(s).indexOf('..') === -1;
  }
  function isScript(p) {
    var s = slashed(p);
    return /\.js$/.test(s) && inRun(s) && !isUnderTest(s) && !isVendored(s) && !inStateFolder(s);
  }
  var WRITTEN = /['"`]([^'"`\s]+\.js)['"`]/g;
  function scriptsNamedIn(text, file) {
    var out = [];
    var m;
    WRITTEN.lastIndex = 0;
    while ((m = WRITTEN.exec(String(text === null || text === undefined ? '' : text)))) {
      var name = slashed(m[1]);
      if (name.indexOf('spirit/') === 0 && inRun(name) && name !== slashed(file) && out.indexOf(name) === -1) out.push(name);
    }
    return out.sort();
  }
  function isCognitiveJob(p) { return COGNITIVE_JOB.test(slashed(p)); }
  function isProduction(p) {
    var s = slashed(p);
    return /\.js$/.test(s) && !isUnderTest(s) && !isVendored(s) && !inStateFolder(s) && !isRunner(s) && !isTool(s) && !isSpecial(s);
  }

  var VENDORED = VENDORED_FOLDERS.slice();
  var P = {
    STAND_IN: STAND_IN,
    VENDORED_FOLDERS: Object.freeze(VENDORED),
    STATE_FOLDERS: Object.freeze(STATE_FOLDERS.slice()),
    TOOLS: Object.freeze(TOOLS.slice()),
    SPECIAL: Object.freeze(SPECIAL.slice()),
    STARTERS: Object.freeze(STARTERS.slice()),
    isVendored: isVendored,
    isStateFolder: isStateFolder,
    inStateFolder: inStateFolder,
    isUnderTest: isUnderTest,
    isSuite: isSuite,
    isTestState: isTestState,
    ownTestOf: ownTestOf,
    fileOfOwnTest: fileOfOwnTest,
    ownDocOf: ownDocOf,
    ownRecordOf: ownRecordOf,
    fileOfOwnRecord: fileOfOwnRecord,
    runnerKind: runnerKind,
    isRunner: isRunner,
    isTool: isTool,
    isSpecial: isSpecial,
    isStarter: isStarter,
    isStarted: isStarted,
    startArgs: startArgs,
    startsNode: startsNode,
    isProduction: isProduction,
    inRun: inRun,
    isScript: isScript,
    isCognitiveJob: isCognitiveJob,
    scriptsNamedIn: scriptsNamedIn,
  };
  if (typeof module === 'object' && module && module.exports) module.exports = P;
}());
