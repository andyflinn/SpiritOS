'use strict';

// spirit/run/spirit/console/command/test/script.js
// The tests of spirit/console/command/script.js, and of no other module (spec: ./script.md). goal/G48.2, the box: "the script
// run://spirit/console/command/script.js will be the consoles command processor"; "the console internal command for navigation is
// \"path\""; "the state of the console is kept in run://spirit/state/console/node.json ... the current navigation path of the
// console and a 256 rolling command history."
// It is reached as the box says it is, through the console's one door: "node spirit/console/script.js <words>" hands the words to
// command.js once. On a scratch node of its own; the state file is read where the box puts it, in that node's tree.

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const H = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

const W = {};
const stateOf = function () { try { return JSON.parse(fs.readFileSync(path.join(W.node.run, 'spirit', 'state', 'console', 'node.json'), 'utf8')); } catch (e) { return null; } };
// The stored path is a whole name, 'spirit' at the root and 'spirit.app.agent' below it (goal/G49.55); at() reads it as the lines and the
// box write it, from the root: '' and 'app.agent'; a stored path of another form reads as NOT-WHOLE and matches nothing.
const at = function () { const s = stateOf(); if (!s) return null; const p = String(s.path || ''); return p === 'spirit' ? '' : p.indexOf('spirit.') === 0 ? p.slice(7) : 'NOT-WHOLE:' + p; };
// The rolling history: the one list of lines the state holds beside the path.
const history = function () {
  const s = stateOf();
  if (!s) return null;
  const k = Object.keys(s).find(function (key) { return key !== 'path' && Array.isArray(s[key]) && s[key].every(function (x) { return typeof x === 'string'; }); });
  return k ? s[k] : null;
};
const last = function () { const h = history(); return h && h.length ? h[h.length - 1] : null; };
function run(words, input) {
  const kid = spawn(process.execPath, [path.join(W.node.run, 'spirit', 'console', 'script.js')].concat(words || []), { cwd: W.node.root, stdio: ['pipe', 'pipe', 'pipe'] });
  const p = { kid: kid, out: '', ended: false, code: null };
  kid.stdout.on('data', function (d) { p.out += String(d); });
  kid.stderr.on('data', function (d) { p.out += String(d); });
  kid.on('exit', function (code) { p.ended = true; p.code = code; });
  if (input !== undefined) kid.stdin.end(input); else kid.stdin.end();
  return H.until(function () { return Promise.resolve(p.ended); }, 120000).then(function () { if (!p.ended) { try { kid.kill(); } catch (e) { /* gone */ } } return p; });
}
const go = function (line) { return run(line.split(' ')); };
// A refusal: said as an error, and the path left as it was. goal/G48.2, box v12: "errors are return in
// JSON.stringify(error,null,2) format.": what it prints is one JSON value, printed by JSON.stringify(error, null, 2).
const asError = function (out) { const t = String(out).trim(); try { const e = JSON.parse(t); return e !== null && typeof e === 'object' && t === JSON.stringify(e, null, 2); } catch (x) { return false; } };
const refused = function (p, before) { return p.ended && asError(p.out) && at() === before; };

test.run('spirit/console/command/script.js exists', 0.2, function () {
  return fs.existsSync(path.join(RUN, 'spirit', 'console', 'command', 'script.js')) || false;
}, test.limit.quick);
test.run('a scratch node comes up', 0.2, async function () {
  W.node = await H.scratchNode({});
  return (!!W.node && W.node.up) || false;
}, test.limit.slow, { why: 'it starts a scratch node' });
test.after(async function () {
  try { if (W.node) await W.node.release(); } catch (e) { /* gone */ }
  try { if (W.node) H.freeTree(W.node); } catch (e) { /* left */ }
});
const up = function () { return !!W.node && W.node.up; };

// "if the prompt is \"spirit\" and the user in the loop types \"path app\", then \"app\" is stored in state as path ... the
// command log stores \"path app\""
test.run('"path app" at the root stores app as the path in spirit/state/console/node.json', 0.4, async function () {
  if (!up()) return false;
  await go('path app');
  return at() === 'app' || false;
}, test.limit.slow, { why: 'it runs console.js as a child process' });
test.run('the stored path is a whole name: spirit.app after "path app"', 0.4, function () {
  const s = stateOf();
  return (!!s && s.path === 'spirit.app') || false;
}, test.limit.quick);
test.run('and the command log stores "path app"', 0.4, function () {
  return (up() && last() === 'path app') || false;
}, test.limit.quick);
// "\"path\" without argument shows the path stored in state"
test.run('"path" without argument shows the path stored in state, and leaves it', 0.4, async function () {
  if (!up()) return false;
  const p = await go('path');
  return (p.ended && /(^|[\s.])app\s*$/.test(p.out.trim()) && at() === 'app') || false;
}, test.limit.slow, { why: 'it runs console.js as a child process' });
// "if the user then types \"path agent\", the command sent to spirit/console/command/script.js is \"path agent\", the command processor
// works out current-path + navigation, and stores \"app.agent\" as current path in state and logs the command as \"path
// app.agent\"."
test.run('"path agent" at app stores app.agent as the path', 0.4, async function () {
  if (!up()) return false;
  await go('path agent');
  return at() === 'app.agent' || false;
}, test.limit.slow, { why: 'it runs console.js as a child process' });
test.run('and logs the command as "path app.agent", as typed from the root', 0.4, function () {
  return (up() && last() === 'path app.agent') || false;
}, test.limit.quick);
// "a path navigation to a path that doesn't exist under run://spirit/ is refused with an error, and the prompt remains"
test.run('a path to a folder that does not exist under spirit is refused with an error, and the path stays', 0.4, async function () {
  if (!up()) return false;
  const p = await go('path nope');
  return refused(p, 'app.agent') || false;
}, test.limit.slow, { why: 'it runs console.js as a child process' });
// "\"path\" with \"<\" as an argument navigates to the parent"
test.run('"path <" at app.agent goes to the parent, app', 0.4, async function () {
  if (!up()) return false;
  await go('path <');
  return at() === 'app' || false;
}, test.limit.slow, { why: 'it runs console.js as a child process' });
// "a path argument that is a name or a dot sequence is always validated as state-path + asked path, and is invalid if it does
// not result in a valid path inside run://spirit/"
test.run('a dot sequence counts from the path in state: "path app.agent" at app (app.app.agent) is refused, the path stays', 0.4, async function () {
  if (!up()) return false;
  const p = await go('path app.agent');
  return refused(p, 'app') || false;
}, test.limit.slow, { why: 'it runs console.js as a child process' });
// "\"path\" with \"<<\" as an argument navigates to the root"
test.run('"path <<" at app goes to the root', 0.4, async function () {
  if (!up()) return false;
  await go('path <<');
  return at() === '' || false;
}, test.limit.slow, { why: 'it runs console.js as a child process' });
test.run('a dot sequence at the root: "path app.agent" stores app.agent', 0.4, async function () {
  if (!up()) return false;
  await go('path app.agent');
  return at() === 'app.agent' || false;
}, test.limit.slow, { why: 'it runs console.js as a child process' });
test.run('"path <<" at app.agent goes straight to the root', 0.4, async function () {
  if (!up()) return false;
  await go('path <<');
  return at() === '' || false;
}, test.limit.slow, { why: 'it runs console.js as a child process' });
// "for the two special arguments \"<\" and \"<<\" the command processor ... responds with an error when the consoles root is
// already reached"
test.run('"path <" at the root is refused with an error, and the path stays the root', 0.4, async function () {
  if (!up()) return false;
  const p = await go('path <');
  return refused(p, '') || false;
}, test.limit.slow, { why: 'it runs console.js as a child process' });
test.run('"path <<" at the root is refused with an error, and the path stays the root', 0.4, async function () {
  if (!up()) return false;
  const p = await go('path <<');
  return refused(p, '') || false;
}, test.limit.slow, { why: 'it runs console.js as a child process' });
// THE verb COMMAND (named api until goal/G49.45, box v11, point 4; goal/G48.3, the box): "if I'm at a branch folder, this command without arguments lists all verbs, in
// simple json format, sorted by name. This is a simple list, without any detailed description. IN JSON FORMAT!!!!"; "if
// there's no branch's api.js it returns a json error."; "if the api command names a verb: it returns that verbs
// command-line-format in json, human and machine readable, with a field \"usage\" at the very bottom". Andy: "the console
// command: \"api search\" will return a JSON.stringify(search,null,2) desription. period." What the branch has is read from
// this tree's own files, by the test only: its api.js names the verbs, each <verb>.json describes one.
// The verbs an api.js names, read in a process of its own, so this test's spirit object stays its own. The spirit branch
// (goal/G49.23, box v22 Part 2: the node branch's verbs are the spirit branch's, the old node branch gone), rel '', is
// spirit/script.js, its verbs spirit.verbs.
const verbsOf = function (rel) {
  const r = require('child_process').spawnSync(process.execPath, ['-e', 'process.stdout.write(JSON.stringify(Object.keys(require(process.argv[1]).verbs || {}).sort()))', rel ? path.join(W.node.run, 'spirit', rel, 'api.js') : path.join(W.node.run, 'spirit', 'script.js')], { encoding: 'utf8', timeout: 30000 });
  try { return JSON.parse(r.stdout); } catch (e) { return null; }
};
const fileOf = function (rel, verb) { try { return JSON.parse(fs.readFileSync(path.join(W.node.run, 'spirit', rel, verb + '.json'), 'utf8')); } catch (e) { return null; } };
const json = function (out) { try { return JSON.parse(String(out).trim()); } catch (e) { return undefined; } };
// One verb's answer: one JSON object holding its file's description and request as they stand, "usage" its last field, a
// line naming the verb.
const describes = function (out, verb, file) {
  const o = json(out);
  if (!o || typeof o !== 'object' || Array.isArray(o) || !file) return false;
  const keys = Object.keys(o);
  return keys[keys.length - 1] === 'usage' && typeof o.usage === 'string' && o.usage.split(' ')[0] === verb &&
    o.description === file.description && JSON.stringify(o.request) === JSON.stringify(file.request);
};
// "verb" AT THE ROOT NO LONGER REFUSES (goal/G49.23, box v22 Part 2): the root is the spirit branch, and its verbs answer
// (the check below); the old check that the root has no api.js went with the old node branch.
// The spirit branch at the root, spirit, where spirit.nodeFacts' verbs stood at node (goal/G49.23, box v22 Part 2).
test.run('"verb" at the root, the spirit branch, lists its verbs in JSON, by name only and sorted, as spirit.verbs names them', 0.4, async function () {
  if (!up()) return false;
  await go('path <<');
  if (at() !== '') return false;
  const p = await go('verb');
  const want = verbsOf('');
  const got = json(p.out);
  return (!!want && want.length > 0 && Array.isArray(got) && JSON.stringify(got) === JSON.stringify(want)) || false;
}, test.limit.slow, { why: 'it runs console.js twice and spirit.js in a child' });
test.run('"verb card" at the root, the spirit branch, answers spirit/card.json\'s description and request in JSON, with "usage" at the very bottom', 0.4, async function () {
  if (!up() || at() !== '') return false;
  const p = await go('verb card');
  return describes(p.out, 'card', fileOf('', 'card')) || false;
}, test.limit.slow, { why: 'it runs console.js as a child process' });
test.run('a verb\'s answer is printed as JSON.stringify(it, null, 2)', 0.4, async function () {
  if (!up() || at() !== '') return false;
  const p = await go('verb card');
  const o = json(p.out);
  return (!!o && typeof o.usage === 'string' && String(p.out).trim() === JSON.stringify(o, null, 2)) || false;
}, test.limit.slow, { why: 'it runs console.js as a child process' });
test.run('"verb nope", a verb the spirit branch does not have, answers a JSON error, and the path stays', 0.4, async function () {
  if (!up() || at() !== '') return false;
  const p = await go('verb nope');
  return refused(p, '') || false;
}, test.limit.slow, { why: 'it runs console.js as a child process' });
test.run('"verb item.get" at spirit.app.desk answers item.get.json\'s description and request, its usage naming item.get and its id', 0.4, async function () {
  if (!up()) return false;
  await go('path <<');
  await go('path app.desk');
  if (at() !== 'app.desk') return false;
  const p = await go('verb item.get');
  const o = json(p.out);
  return (describes(p.out, 'item.get', fileOf('app/desk', 'item.get')) && /\bid=/.test(o.usage)) || false;
}, test.limit.slow, { why: 'it runs console.js three times' });
// WHAT IT LISTS IS WHAT THE CONSOLE OFFERS (goal/G48.8; Andy: "wsl, let the verb list be checked by a general test like
// app-child-general"): which verbs those are, an app's api.js verbs and its server's auto-verbs, is judged for every app by
// spirit/testicle/test/app/any/folderRules/script.js (rule 8); here "verb" prints that same list, sorted.
test.run('"verb" at spirit.app.desk prints the verbs the console offers there, sorted', 0.4, async function () {
  if (!up() || at() !== 'app.desk') return false;
  const p = await go('verb');
  let offered = null;
  try { offered = await LOADER.requireScript('spirit/console/command/script.js').verbsAt('spirit.app.desk'); } catch (e) { offered = null; }
  const want = offered && typeof offered === 'object' ? Object.keys(offered).sort() : null;
  return (!!want && JSON.stringify(json(p.out)) === JSON.stringify(want)) || false;
}, test.limit.slow, { why: 'it runs console.js and loads the command processor' });
// A NEW-FORMAT APP'S SERVER IS ITS server/script.js (goal/G49.29; spirit.appParts names it): the agent, an app server of the new
// format, is offered the auto-verbs beside its verbs; backup, a cgi app with no server (goal/G49.31), is not.
test.run('the console offers remote and DEBUG at spirit.app.agent, a new-format app with a server, beside its verbs', 0.4, async function () {
  let offered = null;
  try { offered = await LOADER.requireScript('spirit/console/command/script.js').verbsAt('spirit.app.agent'); } catch (e) { offered = null; }
  return (!!offered && 'remote' in offered && 'DEBUG' in offered && 'job.run' in offered) || false;
}, test.limit.slow, { why: 'it loads the command processor and reads the tree' });
test.run('the console offers no remote and no DEBUG at spirit.app.backup, a cgi app with no server', 0.4, async function () {
  let offered = null;
  try { offered = await LOADER.requireScript('spirit/console/command/script.js').verbsAt('spirit.app.backup'); } catch (e) { offered = null; }
  return (!!offered && 'run' in offered && !('remote' in offered) && !('DEBUG' in offered)) || false;
}, test.limit.slow, { why: 'it loads the command processor and reads the tree' });
test.run('"verb" at spirit.app.agent.test, a folder with no api.js, answers a JSON error', 0.4, async function () {
  if (!up()) return false;
  await go('path <<');
  await go('path app.agent.test');
  if (at() !== 'app.agent.test') return false;
  const p = await go('verb');
  const r = refused(p, 'app.agent.test');
  await go('path <<');
  return r || false;
}, test.limit.slow, { why: 'it runs console.js four times' });
// EXECUTING VERBS (goal/G48.3, box v7, ## executing verbs): "at a branch, a line typed as its usage shows ... executes that
// verb, and the console shows the json it returns, as JSON.stringify(answer,null,2)."; "a verb the node refuses shows that
// refusal as a json error, as every other console error." ## typing values: "a value with a space in it is put in double
// quotes"; "a value is read as its argument's rule in the verb's own file says: a number argument as a number, a yes/no
// argument as true or false, a list or object argument as JSON". What the node holds is asked over its own door, by the test.
async function call(verb, args) {
  try {
    const r = await fetch(W.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: args || {} }) });
    return { status: r.status, body: await r.json() };
  } catch (e) { return { status: 0, body: null }; }
}
const answered = function (p) { const o = json(p.out); return p.ended && !!o && typeof o === 'object' && o.ok !== false && String(p.out).trim() === JSON.stringify(o, null, 2) ? o : null; };
// spirit.card, node.card at node before goal/G49.23 (box v22 Part 2); the spirit branch is the root.
test.run('at the root, "card" executes spirit.card and shows its answer as JSON.stringify(answer, null, 2)', 0.4, async function () {
  if (!up()) return false;
  await go('path <<');
  if (at() !== '') return false;
  const p = await go('card');
  const o = answered(p);
  const want = await call('spirit.card');
  return (!!o && want.status === 200 && JSON.stringify(o) === JSON.stringify(want.body)) || false;
}, test.limit.slow, { why: 'it runs console.js twice and calls the node' });
test.run('a value with a space, put in double quotes, arrives whole: setDescription description="said in four words"', 0.4, async function () {
  if (!up() || at() !== '') return false;
  const p = await run(['setDescription', 'description="said in four words"']);
  const card = await call('spirit.card');
  return (!!answered(p) && card.status === 200 && card.body.description === 'said in four words') || false;
}, test.limit.slow, { why: 'it runs console.js and calls the node' });
// A DOUBLE QUOTE IN A VALUE (goal/G48.8, wsl: "a quoted value cannot hold a double quote, there is no escape"; Andy: "cw, fix
// the console. push it"): typed \" inside the quotes, it arrives as a double quote.
test.run('a double quote typed \\" inside a quoted value arrives as one: setDescription description="a \\"quoted\\" word"', 0.4, async function () {
  if (!up() || at() !== '') return false;
  const p = await run(['setDescription', 'description="a \\"quoted\\" word"']);
  const card = await call('spirit.card');
  return (!!answered(p) && card.status === 200 && card.body.description === 'a "quoted" word') || false;
}, test.limit.slow, { why: 'it runs console.js and calls the node' });
test.run('an object argument is read as JSON: debug debug={"on":...} sets the node\'s debug flag', 0.4, async function () {
  if (!up() || at() !== '') return false;
  const before = await call('spirit.debug', { debug: {} });
  if (before.status !== 200 || typeof before.body.debug !== 'boolean') return false;
  const want = !before.body.debug;
  const p = await run(['debug', 'debug={"on":' + want + '}']);
  const after = await call('spirit.debug', { debug: {} });
  return (!!answered(p) && after.body.debug === want) || false;
}, test.limit.slow, { why: 'it runs console.js and calls the node twice' });
// A NUMBER BY A VERB EVERY NODE RUNS (goal/G49.41, cw's find): a bundle is named by owner and label since goal/G49.39, no id; net.fetch
// takes timeoutMs, an integer, and refuses a fetch of this machine after its arguments are checked and before anything is sent. So
// "this-machine" says the 5 came through as a number; read as a string it is "bad-request" first. No request leaves the machine.
test.run('a number argument is read as a number: at spirit.net, fetch timeoutMs=5 of this machine is refused this-machine, never bad-request', 0.4, async function () {
  if (!up()) return false;
  await go('path <<');
  await go('path net');
  if (at() !== 'net') return false;
  const p = await go('fetch url=http://127.0.0.1/ timeoutMs=5');
  return (refused(p, 'net') && /this-machine/.test(p.out) && !/bad-request/.test(p.out)) || false;
}, test.limit.slow, { why: 'it runs console.js three times' });
test.run('a verb the node refuses shows the refusal as a JSON error, and the path stays: fetch timeoutMs=five at spirit.net', 0.4, async function () {
  if (!up() || at() !== 'net') return false;
  const p = await go('fetch url=http://127.0.0.1/ timeoutMs=five');
  const o = json(p.out);
  return (refused(p, 'net') && !!o && o.ok === false && /bad-request/.test(p.out)) || false;
}, test.limit.slow, { why: 'it runs console.js as a child process' });
test.run('a yes/no argument is read as true or false: at spirit.contact, search keep=true answers', 0.4, async function () {
  if (!up()) return false;
  await go('path <<');
  await go('path contact');
  if (at() !== 'contact') return false;
  const o = answered(await go('search keep=true'));
  await go('path <<');
  return (!!o && Array.isArray(o.items)) || false;
}, test.limit.slow, { why: 'it runs console.js four times' });
// "a 256 rolling command history": 300 lines given, the newest 256 kept, the oldest gone.
test.run('the command history rolls at 256: after 300 more lines it holds 256, the newest last', 0.4, async function () {
  if (!up()) return false;
  const lines = [];
  // A folder that is there, the old node branch gone since goal/G49.23.
  for (let i = 0; i < 150; i += 1) { lines.push('path app'); lines.push('path <<'); }
  await run([], lines.join('\n') + '\n');
  const h = history();
  return (!!h && h.length === 256 && h[h.length - 2] === 'path app' && at() === '') || false;
}, test.limit.long, { why: 'it feeds console.js 300 lines in one process' });

// ── THE WAIT (goal/G48.6) ──────────────────────────────────────────────────────────────────────────────────────────────
// The box: "an array of wait events will be maintained in spirit/state/console/node.json", with "wait", "wait add
// <event-description>" and "wait remove <event-description-string>"; "wait reads node.db's log on its own node ... through
// the log's one reader, arrivals in spirit/trafficLog/script.js"; "arrivals hands delivered inbound rows only, so the agent's own
// outgoing calls ... never wake a wait"; "a stream's delivery to a server's listener carries a bundle ... each of its entries
// is matched on its own"; "wait add api=<branch>.<verb> <field>=<value> ..."; the read-pointer: "a wake reads every row past
// it once", "the first wait starts at the newest row"; the commands: "it blocks until a wait-row matches or the configured
// timeout passes. A match prints its rows, one JSON line each with its wait-row, and ends 0; a timeout prints that nothing
// came and ends with a code of its own; with no wait-row configured it is refused and ends 1", "one wait at a time per node",
// "wait list shows the configured wait-rows", "wait timeout <seconds> sets the timeout".
// What arrives is written into the scratch node's log by the log's own writer (trafficLog's note), each payload an envelope
// made by the node's packet encoder, as a peer's call lands; no app of the tree is named, the branch is a made-up zzwait.
const packetCodec = LOADER.requireScript('spirit/peer/packet/script.js');
let nodeLog = null;
const arrive = function (body, dir) {
  if (!nodeLog) nodeLog = LOADER.requireScript('spirit/trafficLog/script.js').createTrafficLog({ rootDir: W.node.run });
  const e = packetCodec.encode('call', body);
  return nodeLog.note({ dir: dir || 'in', kind: 'request', peer: 'KEY-ZZWAITPEER', hash: e.envelope.id, outcome: 'delivered', payload: e.text });
};
// goal/G49.45, points 4 and 5: a call lands as a post of kind 'call', { call: '<branch>.<verb>', args }, and a wait-row names it
// call=<branch>.<verb> ("Where it names a verb's path it becomes 'call': the console's wait rows").
const zz = function (verb, args) { return { call: 'zzwait.' + verb, args: args }; };
const PING = 'call=zzwait.ping x=1';
const LISTEN = 'call=zzwait.listener by=andy';
const TIMEOUT_S = 3;
// A wait started now, its end awaited later; what arrives meanwhile is written after a second.
const waitWith = async function (whileWaiting) {
  const p = run(['wait']);
  if (whileWaiting) { await H.sleep(1000); whileWaiting(); }
  return p;
};
const timedOut = function (p) { return p.ended && p.code !== 0 && p.code !== 1 && p.code !== null && String(p.out).trim() !== ''; };
const woke = function (p, row) {
  if (!(p.ended && p.code === 0)) return false;
  return String(p.out).split('\n').some(function (l) { try { JSON.parse(l); } catch (e) { return false; } return l.indexOf(row) !== -1; });
};
test.run('wait with no wait-row configured is refused and ends 1', 0.4, async function () {
  if (!up()) return false;
  await go('path <<');
  const p = await go('wait');
  // Refused as a wait with nothing to wait on, not as a command the console does not know.
  return (p.ended && p.code === 1 && p.out.indexOf('no-such-command') === -1) || false;
}, test.limit.slow, { why: 'it runs console.js twice' });
test.run('wait add call=zzwait.ping x=1 is then shown by wait list', 0.4, async function () {
  if (!up()) return false;
  await go('wait add ' + PING);
  const p = await go('wait list');
  return (p.ended && p.out.indexOf(PING) !== -1) || false;
}, test.limit.slow, { why: 'it runs console.js twice' });
test.run('wait add api=zzwait.ping x=1, the old word, is refused, and wait list does not show it', 0.4, async function () {
  if (!up()) return false;
  const added = await go('wait add api=zzwait.ping x=1');
  const p = await go('wait list');
  // Taken out again where it was kept, so no later wait leans on it.
  if (p.out.indexOf('api=zzwait.ping') !== -1) await go('wait remove api=zzwait.ping x=1');
  return (added.ended && added.code !== 0 && p.ended && p.out.indexOf('api=zzwait.ping') === -1) || false;
}, test.limit.slow, { why: 'it runs console.js twice' });
test.run('the first wait starts at the newest row: a match that came before it does not wake it, and it times out', 0.4, async function () {
  if (!up()) return false;
  await go('wait timeout ' + TIMEOUT_S);
  arrive(zz('ping', { x: 1 }));
  const t0 = Date.now();
  const p = await waitWith();
  W.waitMs = Date.now() - t0;
  return timedOut(p) || false;
}, test.limit.slow, { why: 'it waits for a 3 s wait to time out' });
test.run('wait timeout 3 ends a wait with nothing coming after about 3 s, with a code of its own', 0.4, function () {
  return (typeof W.waitMs === 'number' && W.waitMs >= TIMEOUT_S * 1000 && W.waitMs < TIMEOUT_S * 1000 + 15000) || false;
}, test.limit.quick);
test.run('a delivered call matching call=zzwait.ping x=1 wakes the wait: one JSON line naming its wait-row, and it ends 0', 0.4, async function () {
  if (!up()) return false;
  const p = await waitWith(function () { arrive(zz('ping', { x: 1 })); });
  return woke(p, PING) || false;
}, test.limit.slow, { why: 'it runs a wait in console.js, woken a second in' });
test.run('the row one wait read does not wake the next', 0.4, async function () {
  if (!up()) return false;
  return timedOut(await waitWith()) || false;
}, test.limit.slow, { why: 'it waits for a 3 s wait to time out' });
test.run('a delivered call of zzwait.ping with x=2 does not wake it', 0.4, async function () {
  if (!up()) return false;
  return timedOut(await waitWith(function () { arrive(zz('ping', { x: 2 })); })) || false;
}, test.limit.slow, { why: 'it waits for a 3 s wait to time out' });
test.run('an outgoing call of zzwait.ping with x=1 does not wake it', 0.4, async function () {
  if (!up()) return false;
  return timedOut(await waitWith(function () { arrive(zz('ping', { x: 1 }), 'out'); })) || false;
}, test.limit.slow, { why: 'it waits for a 3 s wait to time out' });
test.run('a match that came while no wait ran wakes the next wait', 0.4, async function () {
  if (!up()) return false;
  arrive(zz('ping', { x: 1 }));
  return woke(await waitWith(), PING) || false;
}, test.limit.slow, { why: 'it runs a wait in console.js' });
const bundle = function (bys) { return JSON.stringify(bys.map(function (by, i) { return { run: 'zzrun', n: i + 1, row: { by: by, text: 'line ' + (i + 1) } }; })); };
test.run('a listener\'s bundle is matched on each entry\'s row: call=zzwait.listener by=andy wakes on a bundle holding one', 0.4, async function () {
  if (!up()) return false;
  await go('wait add ' + LISTEN);
  return woke(await waitWith(function () { arrive(zz('listener', { json: bundle(['bob', 'andy', 'bob']) })); }), LISTEN) || false;
}, test.limit.slow, { why: 'it runs a wait in console.js, woken a second in' });
test.run('a bundle whose entries are all by bob does not wake call=zzwait.listener by=andy', 0.4, async function () {
  if (!up()) return false;
  return timedOut(await waitWith(function () { arrive(zz('listener', { json: bundle(['bob', 'bob']) })); })) || false;
}, test.limit.slow, { why: 'it waits for a 3 s wait to time out' });
test.run('one wait at a time: a second wait while one runs is refused and ends 1', 0.4, async function () {
  if (!up()) return false;
  const first = run(['wait']);
  await H.sleep(1000);
  const second = await go('wait');
  const one = await first;
  // The first a real wait, ended by its timeout; the second refused as a second wait, not as an unknown command.
  return (timedOut(one) && second.ended && second.code === 1 && second.out.indexOf('no-such-command') === -1) || false;
}, test.limit.slow, { why: 'it waits for a 3 s wait to time out' });
// A WAIT WRITES ITS POINTER ALONE (goal/G48.8, cw's fix, 200159f0: "it read the whole state once at its start and wrote it
// back when it moved"): a wait-row added while a wait runs is still there once that wait has ended.
test.run('a wait-row added while a wait runs is still in wait list once that wait has ended', 0.4, async function () {
  if (!up()) return false;
  const first = run(['wait']);
  await H.sleep(1000);
  await go('wait add call=zzwait.later z=1');
  // A row that matches nothing arrives meanwhile, so the wait reads the log and moves its pointer while it runs.
  arrive(zz('ping', { x: 3 }));
  const one = await first;
  const p = await go('wait list');
  const kept = p.ended && p.out.indexOf('call=zzwait.later z=1') !== -1;
  await go('wait remove call=zzwait.later z=1');
  return (timedOut(one) && kept) || false;
}, test.limit.slow, { why: 'it waits for a 3 s wait to time out' });
test.run('wait remove takes the stored string out of wait list', 0.4, async function () {
  if (!up()) return false;
  await go('wait remove ' + PING);
  const p = await go('wait list');
  return (p.ended && p.out.indexOf(PING) === -1 && p.out.indexOf(LISTEN) !== -1) || false;
}, test.limit.slow, { why: 'it runs console.js twice' });

// EVERY LINE SINCE THE LAST WAKE, ONCE (goal/G49.53, box v3; Andy: "any wake must return ALL events since the last wake; an agent
// should not have the option to not read all events since the last wake; a listen must immediately return events that have arrived
// since the last wake"). One wait-row of its own, call=zzseq.ping, and each call tells itself apart by its tag.
const SEQ = 'call=zzseq.ping';
const seq = function (tag) { return { call: 'zzseq.ping', args: { tag: tag } }; };
// How often a tag is in what a wait printed: handed over once is 1, never handed over is 0.
const times = function (p, tag) { return String(p.out).split(tag).length - 1; };
// A wait timed, so "at once" is a number: a wait that found nothing takes the whole of its 3 s.
const timeIt = async function (whileWaiting) { const t0 = Date.now(); const p = await waitWith(whileWaiting); p.ms = Date.now() - t0; return p; };
const AT_ONCE_MS = 2500;
test.run('a wait-row call=zzseq.ping is added, and a wait that reads what came before it times out, so the next starts clean', 0.4, async function () {
  if (!up()) return false;
  await go('wait add ' + SEQ);
  return timedOut(await waitWith()) || false;
}, test.limit.slow, { why: 'it waits for a 3 s wait to time out' });
test.run('two lines that came while no wait ran are both handed over at once on arming, oldest first', 0.4, async function () {
  if (!up()) return false;
  arrive(seq('SEQ-A'));
  arrive(seq('SEQ-B'));
  const p = await timeIt();
  W.seqAB = p;
  const o = String(p.out);
  return (p.ended && p.code === 0 && p.ms < AT_ONCE_MS && times(p, 'SEQ-A') === 1 && times(p, 'SEQ-B') === 1 && o.indexOf('SEQ-A') < o.indexOf('SEQ-B')) || false;
}, test.limit.slow, { why: 'it runs a wait in console.js' });
test.run('a second arming after that waits for a new line: the two handed over are not handed over again', 0.4, async function () {
  if (!up()) return false;
  return timedOut(await waitWith()) || false;
}, test.limit.slow, { why: 'it waits for a 3 s wait to time out' });
test.run('a line that comes while the wait is armed is handed over at once, and only that line', 0.4, async function () {
  if (!up()) return false;
  const p = await timeIt(function () { arrive(seq('SEQ-C')); });
  return (p.ended && p.code === 0 && p.ms < AT_ONCE_MS && times(p, 'SEQ-C') === 1 && times(p, 'SEQ-A') === 0 && times(p, 'SEQ-B') === 0) || false;
}, test.limit.slow, { why: 'it runs a wait in console.js, woken a second in' });
test.run('the next arming does not repeat the line that came while the wait was armed', 0.4, async function () {
  if (!up()) return false;
  return timedOut(await waitWith()) || false;
}, test.limit.slow, { why: 'it waits for a 3 s wait to time out' });
test.run('a line that came, with the console run again in between, is still handed over by the next arming, once', 0.4, async function () {
  if (!up()) return false;
  arrive(seq('SEQ-D'));
  // The console is a process of its own each time: these are restarts between the line and the arming.
  await go('wait list');
  await go('path <<');
  const p = await timeIt();
  const again = await waitWith();
  return (p.ended && p.code === 0 && p.ms < AT_ONCE_MS && times(p, 'SEQ-D') === 1 && timedOut(again)) || false;
}, test.limit.slow, { why: 'it runs console.js several times and waits for a 3 s wait to time out' });
// Box v4, point 5, test 5: "the state file held open by another process while the wait prints: the pointer is still written". On
// Linux nothing holds a file open against a write, so the state file is made unwritable, which fails its write the same way for
// the wait: a pointer kept in that file is then not written, and the line comes again; a pointer in a file of its own is.
test.run('with the console\'s state file unwritable while the wait prints, the line is handed over and the next wait does not hand it over again', 0.4, async function () {
  if (!up()) return false;
  const file = path.join(W.node.run, 'spirit', 'state', 'console', 'node.json');
  let held = null;
  try {
    const p = await timeIt(function () { fs.chmodSync(file, 0o444); arrive(seq('SEQ-E')); });
    held = p;
  } finally { try { fs.chmodSync(file, 0o644); } catch (e) { /* gone */ } }
  const again = await waitWith();
  return (!!held && times(held, 'SEQ-E') === 1 && timedOut(again)) || false;
}, test.limit.slow, { why: 'it runs two waits in console.js, the last one to its 3 s timeout' });
test.run('wait remove takes call=zzseq.ping out again', 0.4, async function () {
  if (!up()) return false;
  await go('wait remove ' + SEQ);
  const p = await go('wait list');
  return (p.ended && p.out.indexOf(SEQ) === -1) || false;
}, test.limit.slow, { why: 'it runs console.js twice' });

// THE VERB'S FUNCTION (goal/G48.8, wsl: "at spirit.app, active key=desk active=true is refused, branch[verb] is not a
// function"; Andy: "cw, fix the console. push it"): a branch whose api.js names a function for a verb (spirit.app: active is
// activeApp) answers it from the console. The key is the app's id, spirit.app.icons (goal/G49.19).
test.run('at spirit.app, "active key=spirit.app.icons active=true" answers ok, through the function its api.js names', 0.4, async function () {
  if (!up()) return false;
  await go('path <<');
  await go('path app');
  const p = await go('active key=spirit.app.icons active=true');
  await go('path <<');
  const o = json(p.out);
  return (p.ended && p.code === 0 && !!o && o.ok === true) || false;
}, test.limit.slow, { why: 'it runs console.js four times' });
