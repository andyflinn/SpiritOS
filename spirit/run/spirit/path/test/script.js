'use strict';
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const P = LOADER.requireScript('spirit/path/script.js');

test.run('isVendored: a path inside a vendored folder, from the run folder or full, with / or \\, is vendored; its loader and a look-alike folder are not', 0.8, function () {
  return P.isVendored('spirit/element/markdownIt/lib/markdown-it.umd.min.js') && P.isVendored('/home/x/spirit/run/spirit/fs/chokidar/index.js') && P.isVendored('C:\\run\\spirit\\fs\\readdirp\\index.js')
    && !P.isVendored('spirit/element/codeEditor/script.js') && !P.isVendored('spirit/element/markdownItX/script.js') && !P.isVendored('') && !P.isVendored(null) || false;
}, test.limit.quick);
test.run('VENDORED_FOLDERS lists the four vendored folders, frozen, and hands out no function: isVendored judges a path', 0.4, function () {
  const V = P.VENDORED_FOLDERS;
  return V.length === 4 && Object.isFrozen(V) && !Object.keys(V).some(function (k) { return typeof V[k] === 'function'; }) && typeof P.isVendored === 'function' && V.indexOf('spirit/element/markdownIt') !== -1 || false;
}, test.limit.quick);
test.run('isStateFolder and inStateFolder: state, app-state and .git, as a folder on the way, not as the file name', 0.4, function () {
  return P.isStateFolder('state') && P.isStateFolder('.git') && !P.isStateFolder('stateful')
    && P.inStateFolder('spirit/state/app/x.json') && P.inStateFolder('a/app-state/b') && !P.inStateFolder('spirit/word/state') && !P.inStateFolder('spirit/word/script.js') || false;
}, test.limit.quick);
test.run('isUnderTest: anything below a test folder, at any depth; a folder whose name only ends in test is not', 0.8, function () {
  return P.isUnderTest('spirit/word/test/script.js') && P.isUnderTest('test/a.js') && P.isUnderTest('spirit/testicle/test/any/twigRules/script.js')
    && !P.isUnderTest('spirit/mytest/script.js') && !P.isUnderTest('spirit/word/script.js') || false;
}, test.limit.quick);
test.run('isSuite: a script directly in a test folder; a rule module deeper below one is not', 0.8, function () {
  return P.isSuite('spirit/word/test/script.js') && P.isSuite('spirit/word/test/other.js')
    && !P.isSuite('spirit/testicle/test/any/twigRules/script.js') && !P.isSuite('spirit/word/script.js') && !P.isSuite('script.js') || false;
}, test.limit.quick);
test.run('isTestState: a json record in a test folder', 0.4, function () {
  return P.isTestState('spirit/word/test/script.json') && P.isTestState('spirit/word/test/other.json') && !P.isTestState('spirit/word/test/script.js') && !P.isTestState('spirit/word/manifest.json') || false;
}, test.limit.quick);
test.run('scriptsNamedIn: the scripts a script\'s code names by a written full spirit path, relative ones left out, constants and lists included, test files kept, its own name and other strings left out', 0.8, function () {
  const code = "require('../../script.js'); const E = 'spirit/element/codeEditor/script.js'; ['spirit/app/script.js', 'spirit/x/test/script.js'].forEach(load); const n = 'notapath.js'; const me = 'spirit/search/string/script.js';";
  return JSON.stringify(P.scriptsNamedIn(code, 'spirit/search/string/script.js')) === JSON.stringify(['spirit/app/script.js', 'spirit/element/codeEditor/script.js', 'spirit/x/test/script.js']) || false;
}, test.limit.quick);
test.run('ownTestOf and fileOfOwnTest turn a script into its own test and back', 0.8, function () {
  return P.ownTestOf('spirit/word/script.js') === 'spirit/word/test/script.js' && P.fileOfOwnTest('spirit/word/test/script.js') === 'spirit/word/script.js'
    && P.ownTestOf('spirit/a/b.js') === 'spirit/a/test/b.js' && P.fileOfOwnTest(P.ownTestOf('spirit/a/b.js')) === 'spirit/a/b.js' || false;
}, test.limit.quick);
test.run('ownDocOf and ownRecordOf name a script\'s own spec and record, whatever it is called, and fileOfOwnRecord turns the record back', 0.8, function () {
  return P.ownDocOf('spirit/word/script.js') === 'spirit/word/test/script.md' && P.ownRecordOf('spirit/word/script.js') === 'spirit/word/test/script.json'
    && P.ownDocOf('spirit/a/b.js') === 'spirit/a/test/b.md' && P.ownRecordOf('spirit/a/b.js') === 'spirit/a/test/b.json'
    && P.fileOfOwnRecord('spirit/a/test/b.json') === 'spirit/a/b.js' && P.fileOfOwnRecord(P.ownRecordOf('spirit/word/script.js')) === 'spirit/word/script.js' || false;
}, test.limit.quick);
test.run('runnerKind and isRunner: the runners none, node and browser, also as a stand-in under testicle temp; nothing else', 0.8, function () {
  return P.runnerKind('spirit/testicle/run/node/script.js') === 'node' && P.runnerKind('spirit/app/testicle/temp/spirit/testicle/run/browser/script.js') === 'browser'
    && P.isRunner('spirit/testicle/run/none/script.js') && !P.isRunner('spirit/testicle/run/node/other.js') && P.runnerKind('spirit/word/script.js') === '' || false;
}, test.limit.quick);
test.run('isTool and isSpecial: testReport, testModule and headLessChrome are the tools, scriptClassify the special one', 0.4, function () {
  return P.isTool('spirit/testicle/testReport/script.js') && P.isTool('spirit/testicle/headLessChrome/script.js') && !P.isTool('spirit/testicle/scriptClassify/script.js')
    && P.isSpecial('spirit/testicle/scriptClassify/script.js') && !P.isSpecial('spirit/word/script.js') || false;
}, test.limit.quick);
test.run('isProduction: a .js that is not under test, vendored, in a state folder, a runner, a tool or the special one', 0.8, function () {
  const yes = ['spirit/word/script.js', 'spirit/element/codeEditor/script.js', 'spirit/app/desk/server/script.js'];
  const no = ['spirit/word/test/script.js', 'spirit/element/markdownIt/lib/markdown-it.umd.min.js', 'spirit/state/x.js', 'spirit/testicle/run/node/script.js',
    'spirit/testicle/testReport/script.js', 'spirit/testicle/scriptClassify/script.js', 'spirit/word/script.json', 'spirit/testicle/test/any/twigRules/script.js'];
  return yes.every(P.isProduction) && !no.some(P.isProduction) || false;
}, test.limit.quick);
test.run('every function answers from the name alone: it loads without fs and answers for a file that does not exist', 0.4, function () {
  const src = require('fs').readFileSync(path.join(RUN, 'spirit', 'path', 'script.js'), 'utf8');
  return !/require\(/.test(src) && P.isProduction('spirit/nowhere/nothing.js') || false;
}, test.limit.quick);
test.run('inRun: a path inside the run folder is in it; one leaving it, an absolute one and an empty one are not', 0.6, function () {
  return P.inRun('spirit/script.js') && P.inRun('spirit\\app\\desk\\script.js') && !P.inRun('../spirit/script.js') && !P.inRun('spirit/../../x.js')
    && !P.inRun('/home/x/spirit/script.js') && !P.inRun('C:/x/spirit/script.js') && !P.inRun('') || false;
}, test.limit.quick);
test.run('isScript: a script of the tree, runners and tools too; a test, a vendored file, one in a state folder, one outside the run folder and a non-script are not', 0.8, function () {
  return P.isScript('spirit/script.js') && P.isScript('spirit/testicle/run/none/script.js') && P.isScript('spirit/testicle/testReport/script.js')
    && !P.isScript('spirit/app/desk/test/script.js') && !P.isScript('spirit/element/markdownIt/lib/markdown-it.umd.min.js') && !P.isScript('spirit/state/x.js')
    && !P.isScript('../spirit/script.js') && !P.isScript('spirit/app/desk/script.md') || false;
}, test.limit.quick);
test.run('isCognitiveJob: a job file directly in a cognitive/job folder, at the top or deep; a spec, a deeper file and a look-alike folder are not', 0.6, function () {
  return P.isCognitiveJob('cognitive/job/review.json') && P.isCognitiveJob('spirit/app/desk/cognitive/job/review.json')
    && !P.isCognitiveJob('spirit/app/desk/cognitive/job/review.md') && !P.isCognitiveJob('spirit/app/desk/cognitive/job/x/review.json') && !P.isCognitiveJob('spirit/app/deskcognitive/job/review.json') || false;
}, test.limit.quick);
test.run('STAND_IN names the debug stand-in folder, the one a runner may also sit in', 0.4, function () {
  return P.STAND_IN === 'spirit/app/testicle/temp' && P.isRunner(P.STAND_IN + '/spirit/testicle/run/none/script.js') || false;
}, test.limit.quick);
test.run('STARTERS names the two scripts a person starts, the server script and the console, and isStarter knows them alone', 0.4, function () {
  return (JSON.stringify(P.STARTERS) === JSON.stringify(['spirit/server/script.js', 'spirit/console/script.js']) && P.isStarter('spirit/server/script.js') && P.isStarter('spirit/console/script.js') &&
    !P.isStarter('spirit/script.js') && !P.isStarter('spirit/testicle/run/none/script.js')) || false;
}, test.limit.quick);
test.run('startArgs starts a script as the server script with --run, the script and its arguments after it', 0.4, function () {
  return (JSON.stringify(P.startArgs('spirit/zz/script.js', ['a', 2])) === JSON.stringify(['spirit/server/script.js', '--run', 'spirit/zz/script.js', 'a', '2']) &&
    JSON.stringify(P.startArgs('spirit/zz/script.js')) === JSON.stringify(['spirit/server/script.js', '--run', 'spirit/zz/script.js'])) || false;
}, test.limit.quick);
test.run('isStarted is true for the script --run started, also as its stand-in copy, and false for any other or none', 0.4, function () {
  const was = process.argv[1];
  try {
    process.argv[1] = 'spirit/zz/script.js';
    const plain = P.isStarted('spirit/zz/script.js') && !P.isStarted('spirit/zy/script.js') && !P.isStarted('');
    process.argv[1] = P.STAND_IN + '/spirit/zz/script.js';
    const standIn = P.isStarted('spirit/zz/script.js');
    process.argv[1] = '/abs/spirit/zz/script.js';
    const direct = !P.isStarted('spirit/zz/script.js');
    return (plain && standIn && direct) || false;
  } finally { process.argv[1] = was; }
}, test.limit.quick);
test.run('startsNode: a command line running the server script as a node or relay is one, with --app or --run it is not, nor any other script', 0.4, function () {
  return (P.startsNode('/usr/bin/node spirit/server/script.js --port 45441') && P.startsNode('node /x/spirit/server/script.js') && P.startsNode('node C:\\x\\spirit\\server\\script.js --relay') &&
    !P.startsNode('node spirit/server/script.js --app spirit/app/x/server/script.js {}') && !P.startsNode('node spirit/server/script.js --run spirit/zz/script.js') &&
    !P.startsNode('node spirit/zz/script.js') && !P.startsNode('')) || false;
}, test.limit.quick);
