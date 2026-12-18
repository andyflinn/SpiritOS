'use strict';
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const P = LOADER.requireScript('spirit/path/script.js');

test.run('isVendored: a path inside a vendored folder, from the run folder or full, with / or \\, is vendored; its loader and a look-alike folder are not', 0.8, function () {
  return P.isVendored('spirit/element/markdownIt/lib/markdown-it.umd.min.js') && P.isVendored('/home/x/spirit/run/spirit/fs/chokidar/index.js') && P.isVendored('C:\\run\\spirit\\fs\\readdirp\\index.js')
    && !P.isVendored('spirit/element/codeMirror.js') && !P.isVendored('spirit/element/markdownItX/script.js') && !P.isVendored('') && !P.isVendored(null) || false;
}, test.limit.quick);
test.run('VENDORED_FOLDERS lists the four vendored folders, frozen, and its holds is isVendored', 0.4, function () {
  const V = P.VENDORED_FOLDERS;
  return V.length === 4 && Object.isFrozen(V) && V.holds === P.isVendored && V.indexOf('spirit/element/markdownIt') !== -1 || false;
}, test.limit.quick);
test.run('isVendoredLoader: spirit/element/codeMirror.js is the one vendored loader', 0.4, function () {
  return P.isVendoredLoader('spirit/element/codeMirror.js') && !P.isVendoredLoader('spirit/element/codeMirror/lib/codemirror.js') || false;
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
test.run('ownTestOf and fileOfOwnTest turn a script into its own test and back', 0.8, function () {
  return P.ownTestOf('spirit/word/script.js') === 'spirit/word/test/script.js' && P.fileOfOwnTest('spirit/word/test/script.js') === 'spirit/word/script.js'
    && P.ownTestOf('spirit/a/b.js') === 'spirit/a/test/b.js' && P.fileOfOwnTest(P.ownTestOf('spirit/a/b.js')) === 'spirit/a/b.js' || false;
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
  const yes = ['spirit/word/script.js', 'spirit/element/codeMirror.js', 'spirit/app/desk/server/script.js'];
  const no = ['spirit/word/test/script.js', 'spirit/element/markdownIt/lib/markdown-it.umd.min.js', 'spirit/state/x.js', 'spirit/testicle/run/node/script.js',
    'spirit/testicle/testReport/script.js', 'spirit/testicle/scriptClassify/script.js', 'spirit/word/script.json', 'spirit/testicle/test/any/twigRules/script.js'];
  return yes.every(P.isProduction) && !no.some(P.isProduction) || false;
}, test.limit.quick);
test.run('every function answers from the name alone: it loads without fs and answers for a file that does not exist', 0.4, function () {
  const src = require('fs').readFileSync(path.join(RUN, 'spirit', 'path', 'script.js'), 'utf8');
  return !/require\(/.test(src) && P.isProduction('spirit/nowhere/nothing.js') || false;
}, test.limit.quick);
