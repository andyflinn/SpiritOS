'use strict';
function underTest(p) { return require('../../../../script.js').requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }
function gitOnce(tools, args, opts) {
  const key = String(opts && opts.cwd) + ' ' + args.join(' ');
  const keep = tools && tools.batch ? (tools.gitKept = tools.gitKept || {}) : null;
  if (keep && Object.prototype.hasOwnProperty.call(keep, key)) return keep[key];
  const out = require('child_process').execFileSync('git', args, opts);
  if (keep) keep[key] = out;
  return out;
}
const SPIRIT = require('../../../../script.js');

function appliesTo(scriptPath) {
  return !scriptPath || /^spirit\//.test(String(scriptPath));
}

function checks(scriptPath, tools) {
const ARGS = scriptPath ? [scriptPath] : [];
const test = tools.test;


const fs = require('fs');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const RUN = tools.run;
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const { branchesOf } = SPIRIT.requireScript('spirit/testicle/testModule/script.js');
const VENDORED_FOLDERS = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;

const ASK_MS = 8000;
const BATCH = 10;
function has(rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } }
function code(file) { let t = ''; try { t = fs.readFileSync(file, 'utf8'); } catch (e) { return ''; } return t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1'); }
const tracked = gitOnce(tools, ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: RUN, encoding: 'utf8' }).split('\n').filter(Boolean);
const BRANCH_FILTER = { branch: SPIRIT.isBranchPath };
const ALL = (function () {
  const old = branchesOf(RUN);
  const known = old.map(function (b) { return b.dir; });
  const inTree = function (rel) { return tracked.indexOf(rel) !== -1 && has(rel); };
  const dirs = tracked.filter(function (f) { return /^spirit\/.+\/script\.js$/.test(f) && !underTest(f) && !VENDORED_FOLDERS.holds(f); })
    .map(function (f) { return path.posix.dirname(f); });
  const fresh = dirs.filter(function (d, i) { return dirs.indexOf(d) === i && known.indexOf(d) === -1 && BRANCH_FILTER.branch(d, inTree) === true; })
    .map(function (d) { return { dir: d, name: path.posix.basename(d), kind: 'branch' }; });
  return old.concat(fresh).sort(function (x, y) { return x.dir < y.dir ? -1 : 1; });
}());
const handed = ARGS[0] ? String(ARGS[0]).replace(/^\.\//, '').replace(/^spirit\/run\//, '').replace(/\/$/, '') : '';
const home = handed ? ALL.filter(function (b) { return handed === b.dir || path.posix.dirname(handed) === b.dir; })[0] : null;
const SERVER_APPS = tracked.filter(function (f) { return /^spirit\/app\/.+\/manifest\.json$/.test(f) && !underTest(f) && has(f); })
  .map(function (f) { return path.posix.dirname(f); })
  .filter(function (d) { return has(d + '/server/script.js') || has(d + '/cgi/script.js'); });
const handedApp = SERVER_APPS.filter(function (d) { return handed === d || handed.indexOf(d + '/') === 0; })[0] || '';
if (handed && !home && !handedApp) return;
const asked = home ? home.dir : '';
const TARGETS = handed ? ALL.filter(function (b) { return b.dir === asked; }) : ALL;

TARGETS.forEach(function (b) { b.branch = SPIRIT.dottedPath(b.dir); });

function overAll(list, judge) {
  let ok = true;
  list.forEach(function (b) { if (!judge(b)) ok = false; });
  return ok;
}
const apps = TARGETS.filter(function (b) { return b.kind === 'app'; });

if (asked) {
  test.run('the folder handed is a branch folder', 0.2, function () {
    return TARGETS.length > 0;
  }, test.limit.quick);
} else {
  test.run('the branch folders are recognized, an app\'s (desk) and a system one (fs) among them', 0.2, function () {
    return (ALL.length >= 20 && ALL.some(function (b) { return b.dir === 'spirit/app/desk'; }) && ALL.some(function (b) { return b.dir === 'spirit/fs'; })) || false;
  }, test.limit.quick);
}
TARGETS.forEach(function (b) {
});

const requestOf = function (dir, v) { try { const j = JSON.parse(fs.readFileSync(path.join(RUN, dir, v + '.json'), 'utf8')); return j && j.request && typeof j.request === 'object' && !Array.isArray(j.request) ? j.request : null; } catch (e) { return null; } };
const withScript = TARGETS.filter(function (b) { return has(b.dir + '/script.js'); }).filter(function (b) {
  const at = path.join(RUN, b.dir, 'script.js');
  try { delete require.cache[require.resolve(at)]; b.smod = require(at); } catch (e) { b.smod = { threw: true }; }
  const v = b.smod && b.smod.verbs;
  b.snames = Array.isArray(v) ? v.slice() : null;
  if (Array.isArray(v)) { b.sverbs = {}; v.forEach(function (n) { b.sverbs[n] = requestOf(b.dir, n); }); }
  else b.sverbs = v && typeof v === 'object' ? v : null;
  return !!b.sverbs || !!b.smod.threw;
});
if (withScript.length) {
  test.run('each verb of its script.js has its <verb>.json, each .json a verb but manifest.json', 0.4, function () {
    return overAll(withScript, function (b) {
      if (!b.sverbs) return false;
      const verbs = Object.keys(b.sverbs);
      let files = [];
      try { files = fs.readdirSync(path.join(RUN, b.dir)).filter(function (f) { return /\.json$/.test(f) && f !== 'manifest.json'; }).map(function (f) { return f.slice(0, -5); }); } catch (e) { return false; }
      if (files.some(function (f) { return verbs.indexOf(f) === -1; })) return false;
      return verbs.every(function (v) {
        let j = null;
        try { j = JSON.parse(fs.readFileSync(path.join(RUN, b.dir, v + '.json'), 'utf8')); } catch (e) { return false; }
        return !!j && typeof j === 'object' && !Array.isArray(j);
      });
    });
  }, test.limit.quick);
}

function described(d) {
  if (typeof d === 'string') return !!typeOf(d);
  if (Array.isArray(d)) return d.length === 1 && described(d[0]);
  if (d && typeof d === 'object') return Object.keys(d).every(function (k) { return described(d[k]); });
  return false;
}
const verbFile = function (b, v) { try { return JSON.parse(fs.readFileSync(path.join(RUN, b.dir, v + '.json'), 'utf8')); } catch (e) { return null; } };
if (withScript.length) {
  test.run('each verb\'s <verb>.json describes its request and its reply, every field by a type path', 0.6, function () {
    return overAll(withScript, function (b) {
      if (!b.sverbs) return false;
      return Object.keys(b.sverbs).every(function (v) {
        const j = verbFile(b, v);
        return !!j && !!j.request && typeof j.request === 'object' && !Array.isArray(j.request) && described(j.request) &&
          Object.prototype.hasOwnProperty.call(j, 'reply') && described(j.reply);
      });
    });
  }, test.limit.quick);
  test.run('its script.js lists its verbs by name alone: a verb\'s request and reply are described in its <verb>.json', 0.6, function () {
    return overAll(withScript, function (b) {
      const v = b.snames;
      return Array.isArray(v) && v.length > 0 && v.every(function (n) { return typeof n === 'string' && /^[A-Za-z][A-Za-z0-9.-]*$/.test(n); });
    });
  }, test.limit.quick);
}

const judged = handed ? SERVER_APPS.filter(function (d) { return d === handedApp; }) : SERVER_APPS;
const SHARED_VERBS = 'spirit/server/app/verbs/script.js';
const FIVE = ['debug', 'listener', 'subscribe', 'unsubscribe', 'remote'];
const PAST_THE_SERVER = [/\beventStream\s*\.\s*publish\b/, /spirit\/job\/processJob\/script\.js/];
const nodeSide = function (d) {
  return tracked.filter(function (f) { return f.indexOf(d + '/') === 0 && /\.js$/.test(f) && !underTest(f) && !/^(element|client)\//.test(f.slice(d.length + 1)) && has(f); });
};
if (judged.length) {
  test.run('an app with a server or cgi script does a spirit require of spirit/server/app/verbs/script.js in its script.js', 0.6, function () {
    return overAll(judged, function (d) {
      return has(d + '/script.js') && code(path.join(RUN, d, 'script.js')).indexOf("requireScript('" + SHARED_VERBS + "'") !== -1;
    });
  }, test.limit.quick);
  test.run('it declares none of the five verbs spirit/server/app/verbs describes', 0.6, function () {
    return overAll(judged, function (d) {
      const text = code(path.join(RUN, d, 'script.js'));
      return FIVE.every(function (v) { return text.indexOf("'" + v + "'") === -1 && !has(d + '/' + v + '.json'); });
    });
  }, test.limit.quick);
  test.run('it sends its pages nothing past spirit/server/app: no event stream publish and no job report of its own', 0.6, function () {
    return overAll(judged, function (d) {
      return nodeSide(d).every(function (f) {
        const text = code(path.join(RUN, f));
        return !PAST_THE_SERVER.some(function (way) { return way.test(text); });
      });
    });
  }, test.limit.quick);
  test.run('its cgi script ends its own process only for a bad start, exit 2: leaving once all is sent is the app server\'s', 0.6, function () {
    return overAll(judged, function (d) {
      if (!has(d + '/cgi/script.js')) return true;
      const calls = code(path.join(RUN, d, 'cgi', 'script.js')).match(/process\s*\.\s*exit\s*\([^)]*\)/g) || [];
      return calls.every(function (c) { return /\(\s*2\s*\)$/.test(c); });
    });
  }, test.limit.quick);
}

const realBranches = TARGETS.filter(function (b) { return has(b.dir + '/script.js') && has(b.dir + '/client/script.js'); });
if (realBranches.length) {
  test.run('every branch holds its AGENTS.md, and it is not empty', 0.4, function () {
    return overAll(realBranches, function (b) {
      let t = '';
      try { t = fs.readFileSync(path.join(RUN, b.dir, 'AGENTS.md'), 'utf8'); } catch (e) { return false; }
      return t.trim().length > 0;
    });
  }, test.limit.quick);
}

function manifestOf(b) {
  try { return JSON.parse(fs.readFileSync(path.join(RUN, b.dir + '/manifest.json'), 'utf8')); } catch (e) { return { threw: true }; }
}
if (apps.length) {
  test.run('its manifest names its icon and its label', 0.4, function () {
    return overAll(apps, function (b) {
      const j = manifestOf(b);
      return !!j && !j.threw && typeof j.icon === 'string' && !!j.icon && typeof j.label === 'string' && !!j.label;
    });
  }, test.limit.quick);
  test.run('its manifest has no kind or operated: the node operates the server', 0.4, function () {
    return overAll(apps, function (b) {
      const j = manifestOf(b);
      return !!j && !j.threw && !('kind' in j) && !('operated' in j);
    });
  }, test.limit.quick);
  test.run('its name is no verb of the app branch', 0.4, function () {
    let appVerbs = [];
    try { appVerbs = fs.readdirSync(path.join(RUN, 'spirit', 'app')).filter(function (f) { if (!/\.json$/.test(f) || f === 'app.json') return false; try { const j = JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', 'app', f), 'utf8')); return !!j && typeof j.description === 'string'; } catch (e) { return false; } }).map(function (f) { return f.slice(0, -5); }); } catch (e) { appVerbs = []; }
    return overAll(apps, function (b) {
      return appVerbs.length > 0 && appVerbs.indexOf(b.name) === -1;
    });
  }, test.limit.quick);
}

const TRIES = [true, 12345, 1.5, 'not a number', 'x', 'yes', 'http://192.0.2.1:9/', 'zz-no-such-file', 'a@b.example', {}, [], '', null];
function typeOf(rule) {
  const r = String(rule).replace(/\?$/, '');
  if (!/^spirit\/([A-Za-z][A-Za-z0-9]*\/)*type(\/[A-Za-z][A-Za-z0-9]*)+\/script\.js$/.test(r)) return null;
  try { return SPIRIT.requireScript(r); } catch (e) { return null; }
}
function takes(T, v) { try { return T.isValid(v) === true; } catch (e) { return false; } }
function wrongFor(T) { return TRIES.find(function (v) { return !takes(T, v); }); }
function goodFor(T) {
  let d; try { d = T.defaultValue(); } catch (e) { d = undefined; }
  if (d !== undefined && takes(T, d)) return d;
  return TRIES.find(function (v) { return takes(T, v); });
}
function typeFor(rule) {
  if (typeof rule === 'string') return typeOf(rule);
  if (Array.isArray(rule)) {
    const row = rule.length === 1 ? typeFor(rule[0]) : null;
    if (!row || goodFor(row) === undefined) return null;
    return {
      isValid: function (v) {
        if (!Array.isArray(v) || !v.every(function (x) { return takes(row, x); })) throw new Error('not that list');
        return true;
      },
      defaultValue: function () { return [goodFor(row)]; },
    };
  }
  if (!rule || typeof rule !== 'object' || Array.isArray(rule)) return null;
  const keys = Object.keys(rule);
  const T = {};
  keys.forEach(function (k) { T[k] = typeFor(rule[k]); });
  if (keys.some(function (k) { return !T[k] || goodFor(T[k]) === undefined; })) return null;
  const optional = function (k) { return /\?$/.test(String(rule[k])); };
  return {
    isValid: function (v) {
      const fits = !!v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).every(function (k) { return !!T[k]; }) &&
        keys.every(function (k) { return v[k] === undefined ? optional(k) : takes(T[k], v[k]); });
      if (!fits) throw new Error('not that object');
      return true;
    },
    defaultValue: function () { const o = {}; keys.forEach(function (k) { if (!optional(k)) o[k] = goodFor(T[k]); }); return o; },
  };
}
function asksFor(fam, verb, decl) {
  const out = [];
  if (!decl || typeof decl !== 'object' || Array.isArray(decl)) return out;
  const keys = Object.keys(decl);
  const T = {};
  keys.forEach(function (k) { T[k] = typeFor(decl[k]); });
  if (keys.some(function (k) { return !T[k] || goodFor(T[k]) === undefined || wrongFor(T[k]) === undefined; })) return [{ fam: fam, verb: verb, unjudged: true }];
  const base = {};
  keys.forEach(function (k) { if (!/\?$/.test(String(decl[k]))) base[k] = goodFor(T[k]); });
  keys.forEach(function (k) {
    const wrong = Object.assign({}, base); wrong[k] = wrongFor(T[k]);
    out.push({ fam: fam, verb: verb, args: wrong });
    if (!/\?$/.test(decl[k])) { const miss = Object.assign({}, base); delete miss[k]; out.push({ fam: fam, verb: verb, args: miss }); }
  });
  out.push({ fam: fam, verb: verb, args: Object.assign({}, base, { zzNoSuchArgument: 1 }) });
  return out;
}

const RELAY_DIR = 'spirit/relay';
const relayHere = withScript.filter(function (b) { return b.dir === RELAY_DIR; });
const servedNew = withScript.filter(function (b) { return !!b.sverbs && b.dir !== RELAY_DIR; });
const switchedNew = servedNew.filter(function (b) {
  if (b.dir.indexOf('spirit/app/') !== 0) return false;
  let j = null; try { j = JSON.parse(fs.readFileSync(path.join(RUN, b.dir, 'manifest.json'), 'utf8')); } catch (e) { j = null; }
  return !!j && !(j.intrinsic === true && !has(b.dir + '/server/script.js'));
});
const onNode = servedNew;
const verbsOf = function (b) { return b.sverbs || {}; };
const PLACED_NEW = `
const s = require(process.argv[1] + '/spirit/script.js');
const out = {};
(async function () {
  for (const d of JSON.parse(process.argv[2])) {
    try {
      const fam = await s.requireScript(d + '/script.js');
      let at = s; d.split('/').slice(1).forEach(function (k) { at = at && at[k]; });
      const decl = (fam && fam.verbs) || {};
      const names = (fam && fam.functions) || {};
      out[d] = { placed: !!at && typeof at === 'object' && at === fam, verbs: Object.keys(decl).length,
        unbound: Object.keys(decl).filter(function (v) { return !(at && typeof at[names[v] || v] === 'function'); }) };
    } catch (e) { out[d] = { threw: true }; }
  }
  console.log(JSON.stringify(out));
  process.exit(0);
}());
`;
const N = { node: null, tree: null };
function raw(call, args) {
  const c = new AbortController();
  const timer = setTimeout(function () { c.abort(); }, ASK_MS);
  return fetch(N.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args === undefined ? {} : args }), signal: c.signal })
    .then(function (r) { return r.text().then(function (t) { let body = null; try { body = JSON.parse(t); } catch (e) { body = null; } return { status: r.status, body: body, text: t }; }); },
      function () { return { status: 0, body: null, text: '' }; })
    .then(function (r) { clearTimeout(timer); return r; });
}
function up() { return !!N.node && N.node.up; }
async function treeOf() {
  if (N.tree) return N.tree;
  const tree = {};
  await H.until(function () {
    return raw('spirit.branch', {}).then(function (r) { const names = r.body && Array.isArray(r.body.branches) ? r.body.branches : []; return onNode.every(function (b) { return names.indexOf(b.branch) !== -1; }); });
  }, 60000);
  for (const b of onNode) {
    const r = await raw('spirit.verb', { branch: b.branch, which: '' });
    const verbs = r.body && Array.isArray(r.body.verbs) ? r.body.verbs : null;
    tree[b.branch] = r.status === 200 && verbs && verbs.length ? verbs : null;
  }
  N.tree = tree;
  return tree;
}
function branchIn(b) { const t = N.tree || {}; return t[b.branch] || null; }
if (onNode.length || relayHere.length) {
  test.run('a scratch node comes up for this suite', 0.2, async function () {
    if (!N.node) N.node = tools.node.node || (tools.node.node = await H.scratchNode({ shared: true }));
    return N.node.up || false;
  }, test.limit.slow, { why: 'it starts a scratch node' });
  const apisHere = onNode.filter(function (b) { return /^spirit\/api\//.test(b.dir); });
  if (apisHere.length) {
    test.run('an api is served once it has a default pairing: the scratch node holds a provider and one pairing for each', 0.2, async function () {
      if (!up()) return false;
      const made = await raw('spirit.provider.add', { icon: '🧪', label: 'zz scratch provider', url: N.node.base + '/v1' });
      if (made.status !== 200 || !made.body || !made.body.id) return false;
      let ok = true;
      for (const b of apisHere) {
        const pair = await raw('spirit.provider.offer.add', { api: b.dir, provider: made.body.id, icon: '🧪', label: 'zz scratch pairing', default: true });
        if (pair.status !== 200) ok = false;
      }
      return ok;
    }, test.limit.slow, { why: 'it adds a provider and pairings to a scratch node' });
  }
  if (switchedNew.length) {
    test.run('its app is switched on', 0.2, async function () {
      if (!up()) return false;
      let ok = true;
      for (const b of switchedNew) {
        const on = await raw('spirit.app.active', { key: b.branch, active: true });
        if (on.status !== 200) ok = false;
      }
      return ok;
    }, test.limit.slow, { why: 'it switches every app on, one after the other, each starting its server' });
  }
  if (servedNew.length) test.run('its script.js, required on the node, stands at its folder\'s path on the spirit object with its verbs bound', 0.4, async function () {
    if (!up()) return false;
    await treeOf();
    const sRun = path.join(N.node.root, 'spirit', 'run');
    const ran = spawnSync(process.execPath, ['-e', PLACED_NEW, sRun, JSON.stringify(servedNew.map(function (b) { return b.dir; }))], { cwd: sRun, encoding: 'utf8', timeout: 120000 });
    let placed = {};
    try { placed = JSON.parse(String(ran.stdout || '').trim().split('\n').pop()); } catch (e) { placed = { threw: true }; }
    return overAll(servedNew, function (b) {
      const g = placed[b.dir] || { threw: true };
      return (!g.threw && g.placed && g.verbs === Object.keys(b.sverbs).length && !g.unbound.length) ? true : false;
    });
  }, test.limit.long, { why: 'it spawns node to require each script.js' });
  if (relayHere.length) test.run("on a node the api list names no spirit.relay: the relay branch is a relay's only", 0.4, async function () {
    if (!up()) return false;
    const r = await raw('spirit.branch', {});
    const names = r.body && Array.isArray(r.body.branches) ? r.body.branches : null;
    return (!!names && names.indexOf('spirit.relay') === -1 && names.length > 0) || false;
  }, test.limit.quick);
  if (onNode.length) test.run('the node\'s api list names its branch, and the branch answers its verbs', 0.4, async function () {
    if (!up()) return false;
    await treeOf();
    return overAll(onNode, function (b) { return !!branchIn(b); });
  }, test.limit.quick);
  const exactly = function (b) {
    const branch = branchIn(b);
    if (!branch) return false;
    const declared = Object.keys(verbsOf(b));
    const offered = branch;
    const decided = ['debug', 'remote', 'listener', 'subscribe', 'unsubscribe'];
    const extra = offered.filter(function (v) { return declared.indexOf(v) === -1 && decided.indexOf(v) === -1; });
    const missing = declared.filter(function (v) { return offered.indexOf(v) === -1; });
    return (!extra.length && !missing.length) ? true : false;
  };
  if (servedNew.length) test.run('it serves exactly the verbs of its script.js', 0.4, function () {
    if (!up()) return false;
    return overAll(servedNew, exactly);
  }, test.limit.quick);
  if (onNode.length) test.run('its branch carries no FS set', 0.4, function () {
    if (!up()) return false;
    return overAll(onNode, function (b) {
      const branch = branchIn(b);
      if (!branch) return false;
      const fs_ = branch.filter(function (v) { return /^FS\./.test(v); });
      return !fs_.length;
    });
  }, test.limit.quick);
  const broken = function (b) { const asks = []; const vs = verbsOf(b); Object.keys(vs).forEach(function (v) { asksFor(b.branch, v, vs[v]).forEach(function (a) { asks.push(a); }); }); return asks; };
  const thrownAt = onNode.filter(function (b) { return broken(b).length > 0; });
  if (thrownAt.length) {
    test.run('every broken call to its branch on /spirit is refused at the door with a 4xx and a code', 0.4, async function () {
      if (!up()) return false;
      let ok = true;
      for (const b of thrownAt) {
        if (!branchIn(b)) { ok = false; continue; }
        const asks = broken(b);
        const first = asks.filter(function (x) { return !x.unjudged; })[0];
        if (first) await H.until(function () { return raw(first.fam + '.' + first.verb, first.args).then(function (r) { return r.status !== 0 && !(r.body && r.body.code === 'app-not-running'); }); }, 60000);
        let wrong = 0;
        let seen = 0;
        for (let i = 0; i < asks.length; i += BATCH) {
          const batch = asks.slice(i, i + BATCH);
          const asked = function (a) {
            if (a.unjudged) return Promise.resolve({ status: 0 });
            const once = function (left) { return raw(a.fam + '.' + a.verb, a.args).then(function (r) { return r.status === 0 && left > 0 ? once(left - 1) : r; }); };
            return once(2);
          };
          const got = await Promise.all(batch.map(asked));
          got.forEach(function (r) {
            seen += 1;
            const c = r.body && r.body.code;
            if (!(r.status >= 400 && r.status < 500 && typeof c === 'string' && c && c !== 'handler-failed')) wrong += 1;
          });
        }
        if (!(seen === asks.length && !wrong)) ok = false;
      }
      return ok;
    }, test.limit.slow, { why: 'it sends every broken call to the node over http' });
  }

  const SENDER_SIDE = `
const SPIRIT = require(process.argv[1] + '/spirit/script.js');
const TRIES = ${JSON.stringify(TRIES)};
const GARBAGE_KINDS = ['garbage', 12345, true, null, { x: 'garbage' }, [1, 2, 3]];
const NOT_AN_OBJECT = [[1, 2, 3], 'garbage', 12345, null];
${typeOf.toString()}
${takes.toString()}
${wrongFor.toString()}
${goodFor.toString()}
${typeFor.toString()}
${asksFor.toString()}
const out = [];
const said = function (call, decl, args) { const r = SPIRIT.checkArgs(call, decl, args); out.push({ call: call, args: args, refused: !!r, code: r ? r.code : null, words: r ? r.message : null }); return !!r; };
for (const b of JSON.parse(require('fs').readFileSync(process.argv[2], 'utf8'))) {
  Object.keys(b.verbs).forEach(function (v) {
    const decl = b.verbs[v];
    const call = b.branch + '.' + v;
    asksFor(b.branch, v, decl).forEach(function (a) { if (a.unjudged) out.push({ call: call, unjudged: true }); else said(call, decl, a.args); });
    const keys = decl && typeof decl === 'object' && !Array.isArray(decl) ? Object.keys(decl) : [];
    const base = {};
    keys.forEach(function (k) { const T = typeFor(decl[k]); if (T && !/\\?$/.test(String(decl[k]))) base[k] = goodFor(T); });
    keys.forEach(function (k) {
      GARBAGE_KINDS.forEach(function (g) {
        const args = Object.assign({}, base); args[k] = g;
        if (SPIRIT.checkArgs(call, decl, args)) said(call, decl, args);
      });
    });
    NOT_AN_OBJECT.forEach(function (g) { said(call, decl, g); });
  });
}
// Written to a file, never stdout: a long line to a pipe is cut short when the process exits before it is flushed.
require('fs').writeFileSync(process.argv[3], JSON.stringify(out));
process.exit(0);
`;
  const SENDER_ROUTE = 'spirit/testicle/test/branchRules/senderSide';
  const SENDER_TEMP = function () { return SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder(SENDER_ROUTE); };
  test.after(function () { try { fs.rmSync(SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder.path(SENDER_ROUTE), { recursive: true, force: true }); } catch (e) {  } });
  const comparedAt = onNode.filter(function (b) { return Object.keys(verbsOf(b)).length > 0; });
  if (comparedAt.length) {
    test.run('every garbage call to its branch is refused by the sender and by the node with the same code and the same words', 0.6, async function () {
      if (!up()) return false;
      await treeOf();
      if (comparedAt.some(function (b) { return !branchIn(b); })) return false;
      if (!N.node.root) return false;
      const sRun = path.join(N.node.root, 'spirit', 'run');
      const temp = SENDER_TEMP();
      const listAt = path.join(temp, 'verbs.json');
      fs.writeFileSync(listAt, JSON.stringify(comparedAt.map(function (b) { return { branch: b.branch, verbs: verbsOf(b) }; })));
      const outAt = path.join(temp, 'asks.json');
      try { fs.rmSync(outAt, { force: true }); } catch (e) {  }
      spawnSync(process.execPath, ['-e', SENDER_SIDE, sRun, listAt, outAt], { cwd: sRun, encoding: 'utf8', timeout: 300000 });
      let asks = null;
      try { asks = JSON.parse(fs.readFileSync(outAt, 'utf8')); } catch (e) { asks = null; }
      if (!Array.isArray(asks) || !asks.length) return false;
      let ok = true;
      for (let i = 0; i < asks.length; i += BATCH) {
        const got = await Promise.all(asks.slice(i, i + BATCH).map(function (a) {
          if (a.unjudged || !a.refused) return Promise.resolve(false);
          const once = function (left) { return raw(a.call, a.args).then(function (r) { return r.status === 0 && left > 0 ? once(left - 1) : r; }); };
          return once(2).then(function (r) {
            const body = r.body || {};
            return r.status >= 400 && r.status < 500 && body.code === a.code && body.error === a.words;
          });
        }));
        if (got.indexOf(false) !== -1) ok = false;
      }
      return ok;
    }, test.limit.slow, { why: 'it sends every garbage call to the node over http' });
  }

  const clients = servedNew.filter(function (b) { return has(b.dir + '/client/script.js'); });
  if (clients.length) {
    test.run('the shell downloads its client/script.js', 0.4, async function () {
      if (!up()) return false;
      let ok = true;
      for (const b of clients) {
        const got = await fetch(N.node.base + '/' + b.dir + '/client/script.js').then(function (r) { return r.text().then(function (t) { return { status: r.status, text: t }; }); }, function () { return { status: 0, text: '' }; });
        if (!(got.status === 200 && got.text.indexOf('.makeStore(') !== -1)) ok = false;
      }
      return ok;
    }, test.limit.quick);
  }
}

test.after(async function () {
  if (!N.node || N.node.letGo) return;
  N.node.letGo = true;
  if (N.node && N.node.shared) { try { await N.node.release(); } catch (e) {  } }
  else if (N.node) {
    try { if (N.node.child) N.node.child.kill(); } catch (e) {  }
    await H.sleep(300);
    try { if (N.node.root) SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(N.node); } catch (e) {  }
  }
});
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'node', own: false, forbids: FORBIDS_NAMES, checks: checks };
