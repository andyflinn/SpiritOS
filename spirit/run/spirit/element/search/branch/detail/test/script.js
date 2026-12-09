'use strict';


const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const PAGE_LOAD = require(path.join(RUN, 'spirit', 'script.js')).requireScript('spirit/testicle/headLessChrome/script.js');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');

const FILE = path.join(__dirname, '..', 'script.js');
const tick = function () { return new Promise(function (r) { setImmediate(r); }); };
const settle = async function () { for (let i = 0; i < 20; i++) await tick(); };
function node(tag) {
  const n = { tag: tag, className: '', innerHTML: '', textContent: '', children: [], parentNode: null,
    appendChild: function (c) { n.children.push(c); c.parentNode = n; return c; },
    removeChild: function (c) { n.children = n.children.filter(function (x) { return x !== c; }); c.parentNode = null; return c; } };
  return n;
}

const FS_SCRIPT = { verbs: { search: { q: 'spirit/type/string/descriptionSelect/script.js?' }, loadFile: { path: 'spirit/type/string/file/script.js' } } };
const EMPTY_SCRIPT = { verbs: {} };
const ODD_SCRIPT = { verbs: { 'x<y': {} } };

let required, asked, D, host, made, html, none, odd;

test.run('the detail runs on a bare window, the branch scripts it asks stood in', 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  required = [];
  asked = [];
  global.document = { createElement: node };
  global.window = { spirit: { escapeHtml: function (s) { return String(s).replace(/</g, '&lt;'); }, element: {},
    readyPromise: Promise.resolve({ tree: function () { asked.push('tree'); return Promise.resolve({}); }, apiTree: function () { asked.push('apiTree'); return Promise.resolve({}); } }) } };
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(window.spirit);
  global.spirit = global.window.spirit;
  const STANDS = { 'spirit/fs/script.js': FS_SCRIPT, 'spirit/empty/script.js': EMPTY_SCRIPT, '<b>/script.js': ODD_SCRIPT };
  global.window.spirit.requireScript = function (p) {
    required.push(String(p));
    return Object.prototype.hasOwnProperty.call(STANDS, p) ? Promise.resolve(STANDS[p]) : Promise.reject(new Error('no stand-in for ' + p));
  };
  const answer = PAGE_LOAD.runAsPage(FILE);
  await settle();
  const SE = global.window.spirit.element || {};
  D = SE.search && SE.search.branch && SE.search.branch.detail === answer ? answer : null;
  return true;
}, test.limit.quick);
test.run('it places itself at spirit.element.search.branch.detail, with a create', 0.2, function () {
  return D && typeof D.create === 'function' ? true : false;
}, test.limit.quick);
test.run("shown a branch, it loads that branch's own script.js on this node for its verbs", 0.4, async function () {
  if (!D || typeof D.create !== 'function') return false;
  D.create(node('div'), { branch: 'spirit.grant' });
  await settle();
  return required.indexOf('spirit/grant/script.js') !== -1 || false;
}, test.limit.quick);

test.run('it lists each verb the branch serves, as its path, sorted', 0.2, async function () {
  if (!D || typeof D.create !== 'function') return false;
  host = node('div');
  made = D.create(host, { branch: 'spirit.fs' });
  await settle();
  const box = host.children[0];
  html = box ? box.innerHTML : '';
  return !!box && /spirit\.fs\.loadFile/.test(html) && /spirit\.fs\.search/.test(html) && html.indexOf('spirit.fs.loadFile') < html.indexOf('spirit.fs.search') ? true : false;
}, test.limit.quick);
test.run('each verb is listed with the fields its request takes', 0.2, function () {
  if (html === undefined) return false;
  return /\{ q \}/.test(html) && /\{ path \}/.test(html) ? true : false;
}, test.limit.quick);
test.run('it asks the node nothing: no tree, its verbs from the branch script alone', 0.2, function () {
  if (!asked || html === undefined) return false;
  return !asked.length ? true : false;
}, test.limit.quick);
test.run('a branch whose script hands no verbs shows it has no verbs', 0.2, async function () {
  if (!D || typeof D.create !== 'function') return false;
  none = node('div');
  D.create(none, { branch: 'spirit.empty' });
  await settle();
  return none.children[0] && /no verbs/.test(none.children[0].innerHTML) ? true : false;
}, test.limit.quick);
test.run('what it paints is escaped', 0.2, async function () {
  if (!D || typeof D.create !== 'function') return false;
  odd = node('div');
  D.create(odd, { branch: '<b>' });
  await settle();
  return odd.children[0] && !/<b>/.test(odd.children[0].innerHTML) ? true : false;
}, test.limit.quick);

test.run('destroy takes it out of its host', 0.2, function () {
  if (!made) return false;
  made.destroy();
  return host.children.length === 0 ? true : false;
}, test.limit.quick);
test.run('a detail destroyed before it drew draws nothing', 0.2, async function () {
  if (!D || typeof D.create !== 'function') return false;
  const late = node('div');
  const gone = D.create(late, { branch: 'spirit.fs' });
  gone.destroy();
  await settle();
  return late.children.length === 0 ? true : false;
}, test.limit.quick);
