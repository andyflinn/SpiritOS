'use strict';
function underTest(p) { return require('../../../../script.js').requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }
const SPIRIT = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const FACE_SCRIPTS = (function () {
  const m = /var FACE = \[([^\]]*)\]/.exec(fs.readFileSync(path.join(RUN, 'spirit/script.js'), 'utf8'));
  return m ? (m[1].match(/'[^']+'/g) || []).map(function (q) { return q.slice(1, -1); }) : [];
}());
const VENDORED_FOLDERS = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
const VENDORED_LOADERS = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_LOADERS;

function appliesTo(scriptPath) {
  return !scriptPath;
}
function pageScript(file) {
  const f = String(file || '');
  return /^spirit\/.+\.js$/.test(f) && !underTest(f) && SERVABLE.fileServable(f);
}
const SERVABLE = SPIRIT.requireScript('spirit/fs/fileSystem/script.js');
const LACKS_NODE = /answered 404|\b(require|process|module|exports|__dirname|__filename|Buffer|global) is not defined\b|Cannot find module|\bfs\b.*not defined/;
const WAIT = 20000;
const SERVERS = { servers: ['spirit.app.agent'] };
const { until, findChrome, chromePage } = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const PAGES = 4;
function productScripts(run) {
  return require('child_process').execFileSync('git', ['ls-files'], { cwd: run, encoding: 'utf8' }).split('\n')
    .filter(function (f) { return VENDORED_LOADERS.indexOf(f) === -1 && /^spirit\/.+\.js$/.test(f) && !underTest(f) && !VENDORED_FOLDERS.holds(f) && fs.existsSync(path.join(run, f)); });
}
function placeKeys(rel) { const k = rel.replace(/\.js$/, '').split('/'); if (k.length > 1 && k[k.length - 1] === 'script') k.pop(); return k.slice(1); }
const ELEMENT_PLACE = /^spirit\/(?:element\/|app\/.+\/element(?:\/|\.js$))/;
function isElementScript(rel, r) { return ELEMENT_PLACE.test(String(rel || '')) && !!r && r.answered === true; }
function listed(bad) { return !bad.length; }

function every(tools) {
  const test = tools.test;
  const E = {};

  test.run('the node its runner hands it is there, with the servers it needs on', 0.2, async function () {
    const n = tools.node && tools.node.node;
    if (!n || !n.base) return false;
    E.node = { base: n.base, run: n.run || (n.root ? path.join(n.root, 'spirit', 'run') : ''), root: n.root, up: true, debug: true };
    if (typeof tools.before === 'function' && E.node.run) await tools.before(E.node.run);
    for (const id of SERVERS.servers) await fetch(E.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.app.active', args: { key: id, active: true } }) }).then(null, function () {  });
    return true;
  }, test.limit.slow, { why: 'it turns on, on the node it is handed, the servers it needs' });
  const nodeUp = function () { return !!E.node && E.node.up && E.node.debug; };

  test.run('there are product scripts to require, each alone, on the node and on a page', 0.2, function () {
    E.req = productScripts(tools.run).filter(function (f) { return f !== 'spirit/script.js'; });
    return E.req.length > 100 || false;
  }, test.limit.quick);
  test.run('some of the product scripts load on a page', 0.2, async function () {
    if (!nodeUp()) return false;
    const chrome = findChrome();
    if (!chrome) return false;
    const page = E.page = await chromePage(chrome);
    if (!page || page.error) return false;
    E.pageLoaded = []; E.pageBad = []; E.noFactory = []; E.nodeOnly = [];
    E.elementScripts = [];
    const pages = [page];
    for (let i = 1; i < PAGES; i += 1) { const more = await chromePage(chrome); if (more && !more.error) pages.push(more); }
    E.pages = pages;
    const loadAll = async function (pg, mine) {
    for (const f of mine) {
      const page = pg;
      await page.send('Page.navigate', { url: E.node.base + '/' });
      await until(function () { return page.evaluate('!!(window.spirit && window.spirit.readyPromise)').then(Boolean); }, WAIT);
      const keys = JSON.stringify(placeKeys(f));
      const got = await page.evaluate('window.spirit.readyPromise.then(function () { window.pageErrors = []; window.addEventListener("error", function (e) { window.pageErrors.push(String((e && e.message) || "error")); }); return spirit.requireScript(' + JSON.stringify(f) + '); })' +
        '.then(function (ans) { var k = ' + keys + '; var at = function (root) { return k.reduce(function (o, x) { return o == null ? undefined : o[x]; }, root); };' +
        ' var el = at(spirit); return JSON.stringify({ why: (window.pageErrors || []).join("; "), err: (window.pageErrors || []).length > 0, placed: at(spirit) !== undefined, factory: !!el && typeof el.create === "function", answered: !!ans && typeof ans.create === "function", same: el === ans }); },' +
        ' function (e) { return JSON.stringify({ why: String((e && e.message) || e), err: true, placed: false, factory: false, answered: false, same: false }); })');
      let r = null; try { r = JSON.parse(got); } catch (e) { r = { err: true, placed: false, factory: false, answered: false, same: false }; }
      if (r.err) { if (LACKS_NODE.test(String(r.why || ''))) E.nodeOnly.push(f); continue; }
      E.pageLoaded.push(f);
      if (!r.placed && FACE_SCRIPTS.indexOf(f) === -1) E.pageBad.push(f);
      if (isElementScript(f, r)) { E.elementScripts.push(f); if (!r.factory || !r.same) E.noFactory.push(f); }
    }
    };
    await Promise.all(pages.map(function (pg, i) { return loadAll(pg, E.req.filter(function (x, k) { return k % pages.length === i; })); }));
    pages.forEach(function (pg) {
      try { if (pg.kid) pg.kid.kill(); } catch (e) {  }
      try { if (pg.profile) fs.rmSync(pg.profile, { recursive: true, force: true }); } catch (e) {  }
    });
    return E.pageLoaded.length > 0 || false;
  }, test.limit.long, { why: 'it loads each product script on a page in Chrome' });
  test.run('every product script that loads on a page stands on the spirit object under its own path', 0.4, function () {
    if (!E.pageLoaded) return false;
    return (E.pageLoaded.length > 0 && !E.pageBad.length) || false;
  }, test.limit.quick);
  test.run('every element script\'s module.exports, a factory with a create, stands on the spirit object under its own path', 0.4, function () {
    if (!E.pageLoaded) return false;
    return (E.elementScripts.length > 0 && !E.noFactory.length) || false;
  }, test.limit.quick);

  test.after(async function () {
    (E.pages || [E.page]).forEach(function (pg) { try { if (pg && pg.kid) pg.kid.kill(); } catch (e) {  } });
  });
}

function checks(scriptPath, tools) {
  if (scriptPath) return;
  every(tools);
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'browser', own: false, forbids: FORBIDS_NAMES, checks: checks };
