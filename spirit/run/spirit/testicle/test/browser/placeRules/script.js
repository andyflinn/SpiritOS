'use strict';
function underTest(p) { return require('../../../../script.js').requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }
const SPIRIT = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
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
const { until, findChrome, scratchNode, chromePage } = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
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

  test.run('testModule.js gives it files to judge', 0.2, function () {
    const reach = SPIRIT.requireScript('spirit/testicle/testModule/script.js').testsFor('').filter(function (t) { return t.test === 'spirit/testicle/run/browser/script.js' && t.file; }).map(function (t) { return t.file; });
    E.files2 = reach.filter(pageScript);
    return E.files2.length > 0 || false;
  }, test.limit.quick);
  test.run('a scratch node comes up with its DEBUG on', 0.2, async function () {
    E.node = await scratchNode(Object.assign({ shared: true, before: tools.before }, SERVERS));
    return (E.node.up && E.node.debug) || false;
  }, test.limit.slow, { why: 'it starts a scratch node' });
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

  test.run('its page is green', 0.4, async function () {
    if (!nodeUp()) return false;
    if (!E.files2 || !E.files2.length) return false;
    const red = [];
    const onPage = (E.files2 || []).filter(function (f) { return (E.nodeOnly || []).indexOf(f) === -1; });
    if (!onPage.length) return false;
    const judgeOne = async function (f) {
      const out = await new Promise(function (resolve) {
        const kid = spawn(process.execPath, [tools.runner, f], { cwd: RUN, env: Object.assign({}, process.env, { SPIRIT_MOUNT_BASE: E.node.base, SPIRIT_RULE_MODULES: 'spirit/testicle/test/browser/pageRules' }), stdio: ['ignore', 'pipe', 'pipe'] });
        let text = '';
        kid.stdout.on('data', function (d) { text += d; });
        kid.stderr.on('data', function (d) { text += d; });
        kid.on('close', function () { resolve(text); });
      });
      const greens = Number((/✅:(\d+)/.exec(out) || [])[1] || 0);
      const reds = Number((/❌:(\d+)/.exec(out) || [])[1] || 0);
      if (!(reds === 0 && greens > 0)) red.push(true);
    };
    let next = 0;
    const lane = async function () { while (next < onPage.length) { const f = onPage[next]; next += 1; await judgeOne(f); } };
    await Promise.all(Array.from({ length: PAGES }, lane));
    return listed(red);
  }, test.limit.long, { why: 'it runs the browser runner on each page module' });

  test.after(async function () {
    (E.pages || [E.page]).forEach(function (pg) { try { if (pg && pg.kid) pg.kid.kill(); } catch (e) {  } });
    if (E.node) {
      try { await E.node.release(); } catch (e) {  }
    }
  });
}

function checks(scriptPath, tools) {
  if (scriptPath) return;
  every(tools);
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'browser', own: false, forbids: FORBIDS_NAMES, checks: checks };
