'use strict';

const path = require('path');
const test = spirit.requireScript('spirit/testicle/testReport/script.js');
const S = spirit.requireScript('spirit/testicle/pageSandbox/script.js');
const PAGE_LOAD = spirit.requireScript('spirit/testicle/headLessChrome/script.js');

test.run('a sandbox is its own window: window, spirit and the names handed in live on it, none on the Node global', 0.4, function () {
  const before = Object.getOwnPropertyNames(globalThis).length;
  const page = S.pageSandbox({ zz: 1 }, { document: { title: 'zz' } });
  return (page.window === page && page.spirit.zz === 1 && page.document.title === 'zz' && Object.getOwnPropertyNames(globalThis).length === before && typeof globalThis.window === 'undefined') || false;
}, test.limit.quick);

test.run('a page file loaded into it lands on its spirit, and its window is the sandbox, not the Node global', 0.4, function () {
  const page = S.pageSandbox({ element: {} });
  PAGE_LOAD.runAsPage(path.join(spirit.runRoot, 'spirit/element/testicleWords/script.js'), page);
  return (!!page.spirit.element && !!page.spirit.element.testicleWords && typeof globalThis.window === 'undefined') || false;
}, test.limit.quick);

test.run('two sandboxes share nothing: a name set in one is not in the other', 0.4, function () {
  const a = S.pageSandbox({});
  const b = S.pageSandbox({});
  require('vm').runInContext('window.zzSeen = 1;', a);
  return (a.zzSeen === 1 && b.zzSeen === undefined) || false;
}, test.limit.quick);

test.run('an Error thrown inside is the suite\'s own Error, so instanceof holds across it', 0.4, function () {
  const page = S.pageSandbox({});
  const e = require('vm').runInContext('new Error("zz")', page);
  return e instanceof Error || false;
}, test.limit.quick);
