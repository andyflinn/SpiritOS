'use strict';
function underTest(p) { return require('../../../../script.js').requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }
const SPIRIT = require('../../../../script.js');
const TITLES = { quotes: SPIRIT.requireScript('spirit/testicle/test/any/moduleRules/script.js').quotesTitles, out: SPIRIT.requireScript('spirit/testicle/test/any/moduleRules/script.js').titlesOut };

function appliesTo(scriptPath) {
  return true;
}

function checks(scriptPath, tools) {
const ARGS = scriptPath ? [scriptPath] : [];
const test = tools.test;
const FORBIDS = tools.forbids || {};
function unforbidden(rel, text) {
  const r = String(rel || '').replace(/^spirit\/run\//, '');
  const own = Object.keys(FORBIDS).filter(function (dir) { return (require('path').posix.dirname(r) === dir && require('path').posix.basename(r) === 'script.js') || r.indexOf(dir + '/test/') === 0; })[0];
  if (!own) return text;
  let t = String(text);
  FORBIDS[own].forEach(function (n) { t = t.split(n).join(String(n).replace(/[^\n]/g, ' ')); });
  return t;
}
if (!String(ARGS[0] || '')) {
  const SH = { run: tools.run };
  const shFs = require('fs');
  const shPath = require('path');
  const productCode = function () {
    const vendored = SPIRIT.requireScript('spirit/path/script.js').VENDORED_FOLDERS;
    const isVendored = SPIRIT.requireScript('spirit/path/script.js').isVendored;
    return require('child_process').execFileSync('git', ['ls-files', '--', '.'], { cwd: SH.run, encoding: 'utf8' }).split('\n').filter(Boolean)
      .filter(function (f) { return /\.js$/.test(f) && !underTest(f) && !(vendored && isVendored(f)) && shFs.existsSync(shPath.join(SH.run, f)); });
  };
  const codeText = function (f) {
    let t = '';
    try { t = shFs.readFileSync(shPath.join(SH.run, f), 'utf8'); } catch (e) { return ''; }
    return t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1');
  };
  const rawText = function (f) { try { return shFs.readFileSync(shPath.join(SH.run, f), 'utf8'); } catch (e) { return ''; } };
  const products = function () { const files = productCode(); return files.length < 100 ? null : files; };
  test.over('spirit/fieldRules/ is gone, and no product script names it', 0.6, function () {
    return shFs.existsSync(shPath.join(SH.run, 'spirit', 'fieldRules')) ? null : products();
  }, function (f) { return !/fieldRules/.test(unforbidden(f, rawText(f))); }, test.limit.quick);
  test.over('spirit/buildStamp/ is gone, and no product script names it', 0.6, function () {
    return shFs.existsSync(shPath.join(SH.run, 'spirit', 'buildStamp')) ? null : products();
  }, function (f) { return !/buildStamp/.test(unforbidden(f, rawText(f))); }, test.limit.quick);
  test.over('no product script requires spirit/client/packet.js; the spirit object requires spirit/peer/packet/script.js', 0.2, function () {
    return /(?:requireScript|requireOne)\(\s*['"]spirit\/peer\/packet\/script\.js['"]\s*\)/.test(codeText('spirit/script.js')) ? products() : null;
  }, function (f) { return unforbidden(f, codeText(f)).indexOf('spirit/client/packet.js') === -1; }, test.limit.quick);
  test.over('no product script names faceable by its old name, contact.faceable, only spirit.contact.faceable', 0.2, products, function (f) { return !(/['"]contact\.faceable['"]/.test(unforbidden(f, codeText(f)))); }, test.limit.quick);
  test.over('no product script names the relabel verb or the auth peer verb', 0.2, products, function (f) { const c = unforbidden(f, codeText(f)); return !(/\brelabel\b/.test(c) || /['"]peer['"]\s*:\s*\{\s*request/.test(c)); }, test.limit.quick);
  test.over('no product script reaches processJob as a member: none names .processJob', 0.4, products, function (f) { return !(/\.processJob\b/.test(unforbidden(f, codeText(f)))); }, test.limit.quick);
  const fs = require('fs');
  const path = require('path');
  const RUN = tools.run;
  const REPO = path.join(RUN, '..', '..');
function gitIn(cwd, args) { return require('child_process').execFileSync('git', args, { cwd: cwd, encoding: 'utf8' }).split('\n').filter(Boolean); }
  test.over('no <verb>.warning.txt is left', 0.4, function () { return gitIn(REPO, ['ls-files']); }, function (f) { return !/\.warning\.txt$/.test(f); }, test.limit.quick);
  const top = function () { return require('child_process').execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: RUN, encoding: 'utf8' }).trim(); };
  const quotedOnly = function (f, holds) {
    if (!TITLES.quotes(f)) return false;
    const inRun = path.join(top(), 'spirit', 'run', f);
    let text = '';
    try { text = fs.readFileSync(fs.existsSync(inRun) ? inRun : path.join(top(), f), 'utf8'); } catch (e) { return false; }
    return !holds(TITLES.out(text));
  };
  const asRun = function (f) { return f.indexOf('spirit/run/') === 0 ? f.slice('spirit/run/'.length) : f; };
  const repoFiles = function () { return require('child_process').execFileSync('git', ['ls-files'], { cwd: top(), encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter(Boolean); };
  const grepped = function (args) {
    let hits = '';
    try { hits = require('child_process').execFileSync('git', ['grep', '-l'].concat(args), { cwd: top(), encoding: 'utf8', maxBuffer: 1 << 26 }); } catch (e) { hits = String((e && e.stdout) || ''); }
    return new Set(hits.split('\n').filter(Boolean).map(asRun));
  };
  let apiHits = new Set();
  test.over('no tracked file names a route under /api/: not the node\'s door, not one of the relay\'s routes', 0.4, function () {
    const old = '/' + ['api', ''].join('/');
    apiHits = grepped(['-I', '-E', '(^|[^:/])' + old.replace(/\//g, '\\/') + '(spirit|relay/)']);
    const vendoredFolders = SPIRIT.requireScript('spirit/path/script.js').VENDORED_FOLDERS;
    const isVendored = SPIRIT.requireScript('spirit/path/script.js').isVendored;
    return repoFiles().map(asRun).filter(function (f) { return !isVendored(f); });
  }, function (f) { return !apiHits.has(f); }, test.limit.slow, { why: 'it greps every tracked file of the repository' });
  const word = ['desk', 'Verify'].join('');
  let verifierHits = new Set();
  test.over('no tracked file names the deleted verifier, by path or by content', 0.4, function () {
    verifierHits = grepped(['-i', '-I', word]);
    return repoFiles().map(asRun).filter(function (f) { return !aside(f); });
  }, function (f) { return (!verifierHits.has(f) || quotedOnly(f, function (t) { return t.toLowerCase().indexOf(word.toLowerCase()) !== -1; })) && f.toLowerCase().indexOf(word.toLowerCase()) === -1; }, test.limit.slow, { why: 'it greps every tracked file of the repository' });
  const SIX = [['openai', 'Chat'], ['pull', 'Origin'], ['push', 'Origin'], ['publish', 'Data'], ['peer', 'Branch', 'Search'], ['head', 'Less', 'Browser']].map(function (p) { return p.join(''); });
  let sixHits = new Set();
  let sixPaths = null;
  test.over('no tracked file names one of the six folders in mixed case, by path or by content', 0.4, function () {
    sixHits = grepped(['-I', '-F'].concat(SIX.reduce(function (a, n) { return a.concat(['-e', n]); }, [])));
    const vendoredFolders = SPIRIT.requireScript('spirit/path/script.js').VENDORED_FOLDERS;
    return repoFiles().map(asRun).filter(function (f) { return !isVendored(f); });
  }, function (f) { return (!sixHits.has(f) || quotedOnly(f, function (t) { return SIX.some(function (n) { return t.indexOf(n) !== -1; }); })) && !SIX.some(function (n) { return f.indexOf(n) !== -1; }); }, test.limit.slow, { why: 'it greps every tracked file of the repository' });
  const OWN_RULE = ['spirit/testicle/test/any/oldNameRules/script.js', 'spirit/testicle/test/any/oldNameRules/test/script.js', 'spirit/testicle/test/any/oldNameRules/test/script.md', 'spirit/testicle/test/any/oldNameRules/test/script.json'];
  const aside = function (f) { return OWN_RULE.indexOf(f) !== -1 || f.indexOf('spirit/element/codeMirror/') === 0; };
  let gone = new Set();
  test.over('no tracked file mentions backup, in any case, by path or by content (this rule\'s own three files and the third-party codeMirror folder apart)', 0.5, function () {
    gone = grepped(['-i', '-I', '-F', 'backup']);
    return repoFiles().map(asRun).filter(function (f) { return !aside(f); });
  }, function (f) { return (!gone.has(f) || quotedOnly(f, function (t) { return /backup/i.test(t); })) && f.toLowerCase().indexOf('backup') === -1; }, test.limit.slow, { why: 'it greps every tracked file of the repository' });
  const FAM = 'fam' + 'ily';
  const famFree = function (text) { return String(text).replace(new RegExp('(font-|voice-|font)' + FAM, 'gi'), '').replace(new RegExp(FAM + "\\s*:\\s*['\"]ipv[46]['\"]", 'gi'), ''); };
  let famHits = new Set();
  test.over('no tracked file says the old word for a branch, in any case, by path or by content: CSS\'s font property and node\'s address option apart (this rule\'s own three files and the third-party codeMirror folder apart)', 0.5, function () {
    famHits = grepped(['-i', '-I', '-F', FAM]);
    return repoFiles().map(asRun).filter(function (f) { return !aside(f); });
  }, function (f) {
    if (f.toLowerCase().indexOf(FAM) !== -1) return false;
    if (!famHits.has(f)) return true;
    let text = '';
    const inRun = path.join(top(), 'spirit', 'run', f);
    try { text = fs.readFileSync(fs.existsSync(inRun) ? inRun : path.join(top(), f), 'utf8'); } catch (e) { return false; }
    if (TITLES.quotes(f)) text = TITLES.out(text);
    return famFree(text).toLowerCase().indexOf(FAM) === -1;
  }, test.limit.slow, { why: 'it greps every tracked file of the repository' });
  let commitHits = new Set();
  test.over('the types commit and commitSelect are gone: no tracked path holds them and no tracked file names their path', 0.5, function () {
    commitHits = grepped(['-I', '-F', '-e', 'type/string/commit', '-e', 'type.string.commit']);
    return repoFiles().map(asRun).filter(function (f) { return !aside(f); });
  }, function (f) { return (!commitHits.has(f) || quotedOnly(f, function (t) { return /type[/.]string[/.]commit/.test(t); })) && f.indexOf('type/string/commit') === -1; }, test.limit.slow, { why: 'it greps every tracked file of the repository' });
  test.run('the six folders stand in lower case, each a folder of the repository', 0.4, function () {
    sixPaths = repoFiles().map(asRun);
    return SIX.every(function (n) { return sixPaths.some(function (f) { return ('/' + f).indexOf('/' + n.toLowerCase() + '/') !== -1; }); }) || false;
  }, test.limit.quick);
}
}

const FORBIDS_NAMES = ['buildStamp', 'fieldRules', 'spirit/client/packet.js', 'contact.faceable', '.processJob', 'relabel'];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
