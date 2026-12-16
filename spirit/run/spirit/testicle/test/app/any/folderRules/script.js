'use strict';
const SPIRIT = require('../../../../../script.js');
function gitOnce(tools, args, opts) {
  const key = String(opts && opts.cwd) + ' ' + args.join(' ');
  const keep = tools && tools.batch ? (tools.gitKept = tools.gitKept || {}) : null;
  if (keep && Object.prototype.hasOwnProperty.call(keep, key)) return keep[key];
  const out = require('child_process').execFileSync('git', args, opts);
  if (keep) keep[key] = out;
  return out;
}
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

function appliesTo(scriptPath) {
  const p = String(scriptPath || '').replace(/\\/g, '/').replace(/^\.\//, '').replace(/^spirit\/run\//, '');
  return !p || p.indexOf('spirit/app/') === 0;
}

function checks(scriptPath, tools) {
const ARGS = scriptPath ? [scriptPath] : [];
const test = tools.test;
const RUN = tools.run;
function code(rel) { let t = ''; try { t = fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return ''; } return t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1'); }
function isFile(rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } }
function isDir(rel) { try { return fs.statSync(path.join(RUN, rel)).isDirectory(); } catch (e) { return false; } }

const TREE = gitOnce(tools, ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: RUN, encoding: 'utf8' })
  .split('\n').filter(Boolean).map(function (f) { return f.replace(/^spirit\/run\//, ''); }).filter(isFile);
const BRANCH_TESTS = 'test';
const APP_FILTER = { app: SPIRIT.isAppPath };
function treeHas(rel) { return TREE.some(function (f) { return f === rel || f.indexOf(rel + '/') === 0; }); }
function treeRead(rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return null; } }
const APPS = Array.from(new Set(TREE.map(function (f) { const m = /^spirit\/app\/([^/]+)\//.exec(f); return m ? m[1] : ''; }).filter(Boolean))).sort()
  .filter(function (n) { return n === BRANCH_TESTS || APP_FILTER.app('spirit/app/' + n, treeHas, treeRead) === true; });

const asked = ARGS[0] ? String(ARGS[0]).replace(/\\/g, '/').replace(/^\.\//, '').replace(/^spirit\/run\//, '') : '';
const askedFolder = (/^spirit\/app\/([^/]+)\//.exec(asked) || [])[1] || '';
const askedApp = askedFolder && (askedFolder === BRANCH_TESTS || APPS.indexOf(askedFolder) !== -1) ? askedFolder : '';
const askedNothing = !!askedFolder && !askedApp && !isFile('spirit/app/' + askedFolder + '/script.js');
const TARGETS = askedApp && askedApp !== BRANCH_TESTS ? APPS.filter(function (n) { return n === askedApp; }) : APPS;

function isElement(rel) { const c = code(rel); return /\bmodule\.exports\s*=/.test(c) && /(^|[^.\w])create\b(?!\s*\()|function\s+create\s*\(/.test(c); }
function manifestOf(n) {
  const rel = 'spirit/app/' + n + '/manifest.json';
  if (!isFile(rel)) return { rel: rel, missing: true };
  try { return { rel: rel, j: JSON.parse(fs.readFileSync(path.join(RUN, rel), 'utf8')) }; } catch (e) { return { rel: rel, threw: true }; }
}

function factsOf(n) {
  const dir = 'spirit/app/' + n;
  const m = manifestOf(n);
  const j = m.j || {};
  return {
    n: n, dir: dir, m: m, j: j, id: j,
    files: TREE.filter(function (f) { return f.indexOf(dir + '/') === 0 && f.indexOf(dir + '/test/') !== 0 && f.split('/').indexOf('test') === -1; }),
    face: isFile(dir + '/element/script.js'),
    server: isFile(dir + '/server/script.js'),
    run: isFile(dir + '/cgi/script.js'),
    main: dir + '/element/script.js',
    api: dir + '/script.js',
    data: dir + '/client/script.js',
  };
}
function each(list, judge) {
  if (!list.length) return false;
  const broken = list.map(judge).filter(function (v) { return v !== true; });
  return !broken.length ? true : false;
}
function verbFiles(dir) {
  try { return fs.readdirSync(path.join(RUN, dir)).filter(function (f) { return f !== 'manifest.json'; }).filter(function (n) { if (!/\.json$/.test(n)) return false; try { const j = JSON.parse(fs.readFileSync(path.join(RUN, dir, n), 'utf8')); return !!j && typeof j.description === 'string'; } catch (e) { return false; } }).map(function (f) { return f.slice(0, -5); }).sort(); } catch (e) { return null; }
}
function apiVerbs(f) {
  const v = verbFiles(path.dirname(f.api));
  return v && v.length ? v : null;
}
function appRules(all) {
  test.run('the app\'s manifest is there', 0.4, function () {
    return each(all, function (f) { return !f.m.missing ? true : false; });
  }, test.limit.quick);
  const have = all.filter(function (f) { return !f.m.missing; });
  if (!have.length) return;
  test.run('the app\'s manifest is valid', 0.4, function () {
    return each(have, function (f) {
      if (f.m.threw) return false;
      try { return SPIRIT.requireScript('spirit/type/object/manifest/script.js').isValid(f.j) === true; } catch (e) { return false; }
    });
  }, test.limit.quick);
  test.run('the app\'s manifest says what it is: a face, a server living with the node, or a run', 0.4, function () {
    return each(have, function (f) { return (f.face || f.server || f.run) ? true : false; });
  }, test.limit.quick);
  const faced = have.filter(function (f) { return f.face; });
  const faceless = have.filter(function (f) { return !f.face; });
  if (faced.length) {
    test.run('the app has a face, and its main element is element.js, or element/script.js in the new format, placed by its path', 0.4, function () {
      return each(faced, function (f) {
        return (isFile(f.main) && isElement(f.main)) ? true : false;
      });
    }, test.limit.quick);
  }
  if (faceless.length) {
    test.run('the app has no face and no element.js, nor element/script.js', 0.4, function () {
      return each(faceless, function (f) { return (!isFile(f.dir + '/element.js') && !isFile(f.dir + '/element/script.js')) ? true : false; });
    }, test.limit.quick);
  }
  const extra = function (f) { return f.files.filter(function (x) { return /\.js$/.test(x) && x !== f.main && isElement(x); }); };
  const intrinsic = have.filter(function (f) { return f.id.intrinsic === true; });
  const free = have.filter(function (f) { return f.id.intrinsic !== true; });
  if (intrinsic.length) {
    test.run('the intrinsic app has no element of its own but element.js, the rest standing in spirit/element/', 0.4, function () {
      return each(intrinsic, function (f) { const e = extra(f); return !e.length ? true : false; });
    }, test.limit.quick);
  }
  if (free.length) {
    test.run('the app that is not intrinsic keeps its other elements in its own element/ folder', 0.4, function () {
      return each(free, function (f) {
        const astray = extra(f).filter(function (x) { return x.indexOf(f.dir + '/element/') !== 0; });
        return !astray.length ? true : false;
      });
    }, test.limit.quick);
  }
  const noApi = have.filter(function (f) { return !isFile(f.api); });
  const withApi = have.filter(function (f) { return isFile(f.api); });
  if (noApi.length) {
    test.run('the app serves no verbs, with no api.js, no script.js and no server', 0.4, function () {
      return each(noApi, function (f) { return !f.server ? true : false; });
    }, test.limit.quick);
  }
  if (withApi.length) {
    test.run('the app\'s api.js, or script.js in the new format, is valid', 0.4, function () {
      return each(withApi, function (f) { const v = apiVerbs(f); return (!!v && v.length > 0) ? true : false; });
    }, test.limit.quick);
    test.run('the app\'s data.js, or client/script.js in the new format, is there', 0.4, function () {
      return each(withApi, function (f) { return isFile(f.data) ? true : false; });
    }, test.limit.quick);
  }
  const served = have.filter(function (f) { return f.server; });
  if (served.length) {
    test.run('the app with a server has it at spirit/app/<name>/server/server.js, its <name>.js loading it there', 0.4, function () {
      return each(served, function (f) {
        return isFile(f.dir + '/server/script.js') && isFile(f.data) && isFile(f.api);
      });
    }, test.limit.quick);
  }
  if (withApi.length) {
    test.run('the console offers at spirit.app.<name> its verbs, and remote and debug when it has a server', 0.4, async function () {
      let console0 = null;
      try { console0 = SPIRIT.requireScript('spirit/console/command/script.js'); } catch (e) { console0 = null; }
      if (!console0 || typeof console0.verbsAt !== 'function') return false;
      const sorted = function (l) { return JSON.stringify(l.slice().sort()); };
      for (const f of withApi) {
        const own = apiVerbs(f);
        let offered = null;
        try { offered = await console0.verbsAt(SPIRIT.childPath('spirit.app', f.n)); } catch (e) { offered = null; }
        if (!own || !offered || typeof offered !== 'object') return false;
        const want = f.server ? own.concat(['remote', 'debug']) : own;
        if (sorted(Object.keys(offered)) !== sorted(want)) return false;
      }
      return true;
    }, test.limit.slow, { why: 'it asks the console for the verbs of each app' });
  }
}

test.run('spirit/app/test/ is the app branch\'s own test folder, the one sub-folder with no manifest', 0.4, function () {
  return (isDir('spirit/app/' + BRANCH_TESTS) && !isFile('spirit/app/' + BRANCH_TESTS + '/manifest.json')) ? true : false;
}, test.limit.quick);
if (askedApp && askedApp !== BRANCH_TESTS) {
  test.run('the file asked about is in a sub-folder of spirit/app/ the tree holds', 0.2, function () {
    return TARGETS.length ? true : false;
  }, test.limit.quick);
}
if (!askedNothing) appRules(TARGETS.filter(function (n) { return n !== BRANCH_TESTS; }).map(factsOf));
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
